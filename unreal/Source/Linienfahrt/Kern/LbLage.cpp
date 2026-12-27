#include "LbLage.h"
#include <cstdlib>
#include <sstream>

namespace lb
{
static constexpr double KL = 1.9; // Abstand der Kupplungsgelenke

void stelleZug(const Gleis& g, const ZugModell& m, double uF, std::vector<Lage>& T, std::vector<Lage>& D)
{
	T.clear();
	D.clear();
	double vs = 0;
	std::vector<double> versatz{0};
	struct Alt { double px, pz, fx, fz; };
	std::vector<Alt> P;
	auto setz = [&](const Teil& t, Lage& L, Alt& A) {
		const double u = uF + vs;
		const double a = t.gedreht ? t.z0 + t.len - t.dreh[1] : t.z0 + t.dreh[0], b = t.gedreht ? t.z0 + t.len - t.dreh[0] : t.z0 + t.dreh[1];
		const Punkt p = g.at(u - a), q = g.at(u - b);
		const double dx = p.x - q.x, dz = p.z - q.z;
		double l = std::hypot(dx, dz);
		if (l == 0) l = 1;
		const double fx = dx / l, fz = dz / l, s = (p.y - q.y) / l;
		if (t.gedreht) L = {q.x - fx * t.dreh[0], q.y - s * t.dreh[0] + 0.012, q.z - fz * t.dreh[0], -fx, -fz, -s};
		else L = {p.x + fx * t.dreh[0], p.y + s * t.dreh[0] + 0.012, p.z + fz * t.dreh[0], fx, fz, s};
		A = {L.x, L.z, fx, fz};
	};
	auto gelenk = [](const Teil& t, const Alt& A, bool hinten, double& x, double& z) {
		const double q = t.gedreht ? -1 : 1, e = t.gedreht ? (hinten ? 0.6 : t.len - 0.6) : (hinten ? t.len - 0.6 : 0.6);
		x = A.px - q * A.fx * e;
		z = A.pz - q * A.fz * e;
	};
	for (size_t i = 0; i < m.teile.size(); ++i)
	{
		const Teil& t = m.teile[i];
		Lage L{};
		Alt A{};
		setz(t, L, A);
		if (i && m.teile[i - 1].wagen != t.wagen)
		{
			for (int k = 0; k < 2; ++k)
			{
				double ax, az, bx, bz;
				gelenk(m.teile[i - 1], P.back(), true, ax, az);
				gelenk(t, A, false, bx, bz);
				vs += std::hypot(ax - bx, az - bz) - KL;
				setz(t, L, A);
			}
			versatz.push_back(vs);
		}
		T.push_back(L);
		P.push_back(A);
	}
	for (const Drehgestell& d : m.gestelle)
	{
		const double u = uF + (d.wagen < static_cast<int>(versatz.size()) ? versatz[d.wagen] : 0);
		const Punkt p = g.at(u - d.z + d.a), q = g.at(u - d.z - d.a);
		const double dx = p.x - q.x, dz = p.z - q.z;
		double l = std::hypot(dx, dz);
		if (l == 0) l = 1;
		D.push_back({(p.x + q.x) / 2, (p.y + q.y) / 2 + 0.012, (p.z + q.z) / 2, dx / l, dz / l, (p.y - q.y) / l});
	}
}

bool modellAusCsv(const std::string& text, const std::string& zug, ZugModell& M)
{
	M = {};
	std::istringstream s(text);
	std::string zeile;
	std::getline(s, zeile);
	while (std::getline(s, zeile))
	{
		if (!zeile.empty() && zeile.back() == '\r') zeile.pop_back();
		std::vector<std::string> F;
		std::istringstream q(zeile);
		std::string f;
		while (std::getline(q, f, ';')) F.push_back(f);
		if (F.size() < 11 || F[0] != zug) continue;
		auto n = [&](int i) { return std::strtod(F[i].c_str(), nullptr); };
		if (F[1] == "0")
		{
			Teil t;
			t.datei = F[2];
			t.z0 = n(3);
			t.len = n(4);
			t.dreh[0] = n(5);
			t.dreh[1] = n(6);
			t.gedreht = F[7] == "1";
			t.wagen = static_cast<int>(n(8));
			M.teile.push_back(t);
		}
		else
		{
			Drehgestell d;
			d.datei = F[2];
			d.z = n(3);
			d.wagen = static_cast<int>(n(8));
			d.a = n(9);
			d.r = n(10);
			M.gestelle.push_back(d);
		}
	}
	return !M.teile.empty();
}
} // namespace lb
