// Prüft den C++-Kern gegen Fahrten des bisherigen Spiels. Bauen: siehe Tests/pruefen.sh
#include "../Source/Linienfahrt/Kern/LbLaden.h"
#include "../Source/Linienfahrt/Kern/LbLage.h"
#include "../Source/Linienfahrt/Kern/LbZug.h"
#include <cstdio>
#include <fstream>
#include <sstream>
using namespace lb;
static std::string lies(const std::string& p) { std::ifstream f(p, std::ios::binary); std::stringstream s; s << f.rdbuf(); return s.str(); }
static int fehler = 0;
static void soll(const char* t, bool ok, const char* x = "") { if (!ok) ++fehler; std::printf("%s %s %s\n", ok ? "ok   " : "FEHLT", t, x); }
int main(int argc, char** argv)
{
	const std::string D = argc > 1 ? argv[1] : "..";
	char z[400];
	Gleis G[2];
	for (int i = 0; i < 2; ++i)
	{
		G[i].richtung = i ? -1 : 1;
		std::string f;
		const bool ok = gleisAusCsv(lies(D + "/Content/Daten/" + (i ? "gleis_schildesche.csv" : "gleis_senne.csv")), G[i], &f);
		soll("Gleis geladen", ok, f.c_str());
		if (!ok) return 1;
		weichenAusCsv(lies(D + "/Content/Daten/weichen.csv"), G[i]);
		double mx = 0, st = 0;
		for (int k = 1; k < G[i].n(); ++k)
		{
			mx = std::max(mx, std::abs(std::hypot(G[i].x[k] - G[i].x[k - 1], G[i].z[k] - G[i].z[k - 1]) - 1));
			st = std::max(st, std::abs(G[i].y[k] - G[i].y[k - 1]));
		}
		std::snprintf(z, sizeof z, "%d m, %zu Weichen, größte Abweichung vom Meterraster %.3f m, steilste Stelle %.1f %%", G[i].n(), G[i].weichen.size(), mx, st * 100);
		soll("Raster gleichmäßig, keine Stufen", mx < 0.06 && st < 0.12, z);
	}
	for (const char* n : {"senne_m8dmb4", "schildesche_m8d2_nass", "senne_m8d2_schnee"})
	{
		std::ifstream f(D + "/Tests/" + n + ".csv");
		std::string kopf, sp;
		std::getline(f, kopf);
		std::getline(f, sp);
		double dt = 0, haft = 1, u0 = 0;
		int dir = 0, schnee = 0;
		char zug[32];
		if (std::sscanf(kopf.c_str(), "# %31s %d dt=%lf haft=%lf schnee=%d u0=%lf", zug, &dir, &dt, &haft, &schnee, &u0) != 6) { soll(n, false, "Kopfzeile"); continue; }
		Zug t(G[dir > 0 ? 0 : 1], std::string(zug) == "m8d2" ? zugM8D2() : zugM8DMB4());
		t.umwelt.haft = haft;
		t.umwelt.schnee = schnee;
		t.u = u0;
		double du = 0, dv = 0, vmax = 0;
		int k = 0;
		std::string s;
		while (std::getline(f, s))
		{
			double h, fe, no, zw, zu, stm, fg, sa, u, v, kr;
			if (std::sscanf(s.c_str(), "%lf;%lf;%lf;%lf;%lf;%lf;%lf;%lf;%lf;%lf;%lf", &h, &fe, &no, &zw, &zu, &stm, &fg, &sa, &u, &v, &kr) != 11) continue;
			t.b.hebel = h; t.b.feder = fe > 0; t.b.notbremse = no > 0; t.b.zwang = zw > 0; t.b.tuerenZu = zu > 0; t.b.strom = stm > 0; t.b.sand = sa;
			t.fahrgaeste = static_cast<int>(fg);
			t.schritt(dt);
			du = std::max(du, std::abs(t.u - u));
			dv = std::max(dv, std::abs(t.v - v));
			vmax = std::max(vmax, t.v);
			++k;
		}
		std::snprintf(z, sizeof z, "%d Schritte, %.0f m, höchstens %.0f km/h, Abweichung %.4f m und %.5f m/s", k, t.weg, vmax * 3.6, du, dv);
		soll(n, k > 5000 && t.weg > 500 && du < 0.5 && dv < 0.02, z);
	}
	// Kastenlage: beide Drehzapfen liegen auf der Achse
	{
		double e = 0;
		for (double u = 100; u < G[0].n() - 100; u += 7)
		{
			const auto& m = mass(Wagen::MB4);
			const Kastenlage k = kastenlage(G[0], u, m.dreh[0], m.dreh[1]);
			const Punkt A = G[0].at(u - m.dreh[0]);
			e = std::max(e, std::hypot(k.x - std::sin(k.kurs) * m.dreh[0] - A.x, k.z + std::cos(k.kurs) * m.dreh[0] - A.z));
		}
		std::snprintf(z, sizeof z, "%.6f m", e);
		soll("Drehzapfen auf der Gleisachse", e < 1e-6, z);
	}
	// Lage aller Wagenteile und Drehgestelle gegen das bisherige Spiel
	{
		const std::string F = lies(D + "/Content/Daten/fahrzeuge.csv");
		ZugModell M[2];
		const bool ok = modellAusCsv(F, "m8dmb4", M[0]) && modellAusCsv(F, "m8d2", M[1]) && M[0].teile.size() == 7 && M[0].gestelle.size() == 10 && M[1].teile.size() == 6 && M[1].gestelle.size() == 8;
		soll("Zugmodelle geladen", ok);
		std::ifstream f(D + "/Tests/lagen.csv");
		std::string s;
		std::getline(f, s);
		double e = 0, r = 0;
		int n = 0;
		std::vector<Lage> T, B;
		while (std::getline(f, s))
		{
			char zug[32];
			int dir, teil;
			double u, x, y, zz, vx, vy, vz;
			if (std::sscanf(s.c_str(), "%31[^;];%d;%lf;%d;%lf;%lf;%lf;%lf;%lf;%lf", zug, &dir, &u, &teil, &x, &y, &zz, &vx, &vy, &vz) != 10) continue;
			stelleZug(G[dir > 0 ? 0 : 1], M[std::string(zug) == "m8d2"], u, T, B);
			const Lage& L = teil < static_cast<int>(T.size()) ? T[teil] : B[teil - T.size()];
			e = std::max(e, std::hypot(std::hypot(L.x - x, L.y - y), L.z - zz));
			const double l = std::hypot(1.0, L.neig);
			r = std::max(r, std::hypot(std::hypot(L.vx / l - vx, L.vz / l - vz), L.neig / l - vy));
			++n;
		}
		std::snprintf(z, sizeof z, "%d Lagen, höchstens %.4f m und %.5f daneben", n, e, r);
		soll("Kästen und Drehgestelle liegen wie im Spiel", n > 1500 && e < 0.01 && r < 0.001, z);
	}
	// Bremsweg: berechneter und gefahrener Weg
	{
		Zug t(G[0], zugM8DMB4());
		t.u = 9000;
		t.v = 50 / 3.6;
		t.b.feder = false;
		const double s = t.bremsweg(), u0 = t.u;
		t.b.hebel = -0.72;
		for (int i = 0; i < 6000 && t.v > 0; ++i) t.schritt(1.0 / 60);
		std::snprintf(z, sizeof z, "gerechnet %.0f m, gefahren %.0f m", s, t.u - u0);
		soll("Bremsweg aus 50 km/h", t.v == 0 && t.u - u0 <= s + 1 && t.u - u0 > s * 0.6, z);
	}
	std::printf(fehler ? "%d Fehler\n" : "alles gut\n", fehler);
	return fehler ? 1 : 0;
}
