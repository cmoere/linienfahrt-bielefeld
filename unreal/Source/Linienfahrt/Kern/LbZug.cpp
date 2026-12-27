#include "LbZug.h"

namespace lb
{
static double vz(double v) { return v > 0 ? 1.0 : v < 0 ? -1.0 : 0.0; }

const WagenMass& mass(Wagen w)
{
	static const WagenMass m8d{26.89, {2.6, 10.2, 15.99, 23.59}, 1.8, 0.66};
	static const WagenMass mb4{14.24, {3.75, 9.79}, 1.8, 0.66};
	return w == Wagen::MB4 ? mb4 : m8d;
}
const ZugArt& zugM8D2()
{
	static const ZugArt z{"M8D + M8D", {Wagen::M8D, Wagen::M8DGedreht}, 68.0, 760, 53.78, 1.12, 70, 308};
	return z;
}
const ZugArt& zugM8DMB4()
{
	static const ZugArt z{"M8D + MB4 + M8D", {Wagen::M8D, Wagen::MB4, Wagen::M8DGedreht}, 84.1, 760, 68.02, 0.95, 70, 389};
	return z;
}

double Zug::zugkraft(double V) const
{
	if (!b.strom) return 0;
	const double m = masse() * 1.1; // Zuschlag für drehende Massen
	return std::min({art->aMax * (art->leer + 8) / masse(), 0.88 * art->kw / m / std::max(1.5, V), 1.25});
}

double Zug::widerstand(double V) const
{
	const double L = art->laenge;
	double k = 0;
	for (double q : {3.0, L * 0.33, L * 0.66, L - 3.0}) k += std::abs(gleis->kruemmung(u - q)) / 4;
	const Oberbau o = gleis->oberbau[gleis->ix(u - L / 2)];
	const double w0 = o == Oberbau::Strasse ? 0.045 : o == Oberbau::Seitenlage ? 0.036 : 0.03;
	double w = w0 + 0.00016 * V * V * (gleis->imTunnel(u) ? 1.7 : 1.0) + 3.9 * std::max(0.0, k - 0.0008);
	for (const Weiche& q : gleis->weichen)
		if (u > q.u && u - L < q.u) w += 0.004;
	return w + (umwelt.schnee ? 0.012 : 0.0);
}

double Zug::bremsMax() const
{
	const double n = art->leer + art->plaetze * 0.035;
	return klemm((art->mitBeiwagen() ? 1.3 : 1.36) * n / masse(), 1.12, 1.44);
}

double Zug::hang() const
{
	const double L = art->laenge;
	return (gleis->steig(u - 4) + gleis->steig(u - L * 0.35) + gleis->steig(u - L * 0.65) + gleis->steig(u - L + 4)) / 4;
}

double Zug::tempolimit() const
{
	double t = gleis->tempoBei(u);
	for (double q = 4; q < art->laenge; q += 4) t = std::min(t, gleis->tempoBei(u - q));
	return t;
}

double Zug::bremsweg(double vZiel) const
{
	const double V = std::abs(v);
	if (V <= vZiel) return 0;
	const double nutz = std::max(0.3, std::min(0.72 * bremsMax(), 1.5 * umwelt.haft * 0.62));
	const double br = std::max(0.25, nutz + G * hang());
	return V * (art->mitBeiwagen() ? 1.45 : 1.2) + (V * V - vZiel * vZiel) / (2 * br);
}

void Zug::schritt(double dt)
{
	const double v0 = v, g = G * hang(), V = std::abs(v), lim = art->vMax / 3.6;
	double soll = 0;
	const bool schnell = b.notbremse || b.zwang;
	if (schnell) soll = -2.7;
	else if (b.hebel > 0 && b.tuerenZu && !b.feder) soll = b.hebel * zugkraft(V) * (V > lim ? 0 : 1);
	else if (b.hebel < 0)
	{
		soll = b.hebel * bremsMax();
		// kurz vor dem Stand lässt die Bremse nach, sonst ruckt der Zug beim Anhalten
		if (V < 0.8 && b.hebel > -0.95 && kraft < -0.4 && g > -0.25) soll *= 0.55 + 0.45 * V / 0.8;
	}
	const double grenze = 1.5 * umwelt.haft * (b.sand > 0 ? 1.35 : 1.0) + (b.notbremse ? 1.4 : 0.0); // Schienenbremse hilft bei der Notbremsung
	schleudern = false;
	if (std::abs(soll) > grenze && V > 0.3)
	{
		schleudern = true;
		soll = vz(soll) * grenze * 0.8;
	}
	if (b.sand > 0) b.sand -= dt;
	const double ruck = schnell ? 12.0 : 1.3;
	kraft += klemm(soll - kraft, -ruck * dt, ruck * dt);
	if (std::abs(soll) < 0.01 && V < 0.05) kraft = 0;

	const double wid = V > 0.02 ? widerstand(V) : 0.0;
	const double r = b.richtung < 0 ? -1.0 : 1.0;
	double neu;
	if (kraft < 0 || (V < 0.02 && kraft <= 0))
	{
		const double acc = kraft * vz(v != 0 ? v : r) - wid * vz(v) - g;
		const double nv = v + acc * dt;
		neu = (vz(nv) != vz(v) || V < 0.03) ? 0.0 : nv;
	}
	else
	{
		neu = v + (kraft * r - wid * vz(v) - g) * dt;
		if (r > 0 && v >= 0 && neu < 0) neu = 0;
		if (r < 0)
		{
			neu = std::max(neu, -10 / 3.6);
			if (v <= 0 && neu > 0) neu = 0;
		}
	}
	if (b.feder) neu = std::abs(neu) < 0.5 ? 0.0 : neu - vz(neu) * 2 * dt;
	v = neu;
	a = misch(a, (v - v0) / dt, std::min(1.0, dt * 6));
	weg += std::abs(v) * dt;
	u = klemm(u + v * dt, art->laenge * 0.3, gleis->n() - 1.0);
}

Kastenlage kastenlage(const Gleis& g, double uSpitze, double d1, double d2)
{
	const Punkt A = g.at(uSpitze - d1), B = g.at(uSpitze - d2);
	const double dx = A.x - B.x, dz = A.z - B.z, l = std::max(1e-9, std::hypot(dx, dz)), fx = dx / l, fz = dz / l, s = (A.y - B.y) / l;
	return {A.x + fx * d1, A.y + s * d1, A.z + fz * d1, std::atan2(fx, -fz), std::atan(s)};
}
} // namespace lb
