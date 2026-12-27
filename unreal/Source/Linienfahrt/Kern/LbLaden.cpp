#include "LbLaden.h"
#include <cstdlib>

namespace lb
{
// strtod richtet sich nach der Ländereinstellung des Programms, darum eigener Leser mit Punkt als Dezimalzeichen
static double zahl(const char*& p)
{
	bool neg = false;
	if (*p == '-') { neg = true; ++p; }
	double v = 0;
	while (*p >= '0' && *p <= '9') v = v * 10 + (*p++ - '0');
	if (*p == '.')
	{
		++p;
		double z = 0, n = 1;
		while (*p >= '0' && *p <= '9') { z = z * 10 + (*p++ - '0'); n *= 10; }
		v += z / n;
	}
	if (*p == 'e' || *p == 'E')
	{
		++p;
		bool en = false;
		if (*p == '-') { en = true; ++p; } else if (*p == '+') ++p;
		int e = 0;
		while (*p >= '0' && *p <= '9') e = e * 10 + (*p++ - '0');
		v *= std::pow(10.0, en ? -e : e);
	}
	return neg ? -v : v;
}
static std::vector<std::vector<double>> tabelle(const std::string& t, size_t spalten)
{
	std::vector<std::vector<double>> o;
	const char* p = t.c_str();
	while (*p && *p != '\n') ++p; // Kopfzeile
	while (*p)
	{
		++p;
		if (!*p) break;
		std::vector<double> z;
		while (*p && *p != '\n' && *p != '\r')
		{
			if (z.size() < spalten) z.push_back(zahl(p));
			while (*p && *p != ';' && *p != '\n' && *p != '\r') ++p;
			if (*p == ';') ++p;
		}
		if (*p == '\r') ++p;
		if (z.size() >= spalten) o.push_back(z);
	}
	return o;
}
bool gleisAusCsv(const std::string& text, Gleis& G, std::string* fehler)
{
	const auto T = tabelle(text, 9);
	if (T.size() < 20)
	{
		if (fehler) *fehler = "zu wenige Zeilen";
		return false;
	}
	for (auto* v : {&G.x, &G.y, &G.z, &G.h, &G.k, &G.tempo}) v->clear();
	G.tunnel.clear();
	G.oberbau.clear();
	for (size_t i = 0; i < T.size(); ++i)
	{
		const auto& q = T[i];
		if (std::abs(q[0] - static_cast<double>(i)) > 1e-6)
		{
			if (fehler) *fehler = "Lücke im Raster bei Zeile " + std::to_string(i + 2);
			return false;
		}
		G.x.push_back(q[1]);
		G.z.push_back(q[2]);
		G.y.push_back(q[3]);
		G.h.push_back(q[4]);
		G.k.push_back(q[5]);
		G.tempo.push_back(q[6]);
		G.tunnel.push_back(static_cast<uint8_t>(q[7]));
		G.oberbau.push_back(static_cast<Oberbau>(static_cast<int>(q[8])));
	}
	return true;
}
bool weichenAusCsv(const std::string& text, Gleis& G)
{
	G.weichen.clear();
	for (const auto& q : tabelle(text, 4))
		if (static_cast<int>(q[0]) == G.richtung) G.weichen.push_back({q[1], q[2] > 0.5, static_cast<int>(q[3])});
	return !G.weichen.empty();
}
} // namespace lb
