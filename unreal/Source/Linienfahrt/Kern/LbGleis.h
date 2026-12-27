// Gleisachse in Metern, Raster 1 m. Reines C++17 ohne Unreal, damit sich der Kern auch ohne Engine prüfen lässt.
// Koordinaten: x Osten, z Süden, y Höhe über NN. Kurs h: 0 = Norden, im Uhrzeigersinn, Einheit rad.
#pragma once
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <vector>

namespace lb
{
constexpr double G = 9.81;

inline double klemm(double v, double a, double b) { return v < a ? a : v > b ? b : v; }
inline double misch(double a, double b, double t) { return a + (b - a) * t; }
inline double winkel(double a) { return std::atan2(std::sin(a), std::cos(a)); }

// Oberbau: bestimmt den Grundwiderstand
enum class Oberbau : uint8_t { Tunnel = 0, Strasse = 1, Seitenlage = 2, Eigen = 3, Einschnitt = 4 };

struct Punkt
{
	double x = 0, y = 0, z = 0, h = 0;
	int i = 0;
};

struct Weiche
{
	double u = 0;
	bool spitz = false;
	int seite = 0;
};

class Gleis
{
public:
	int richtung = 1; // 1 Senne, -1 Schildesche
	std::vector<double> x, y, z, h, k; // k Krümmung 1/m, rechts positiv
	std::vector<double> tempo; // km/h
	std::vector<uint8_t> tunnel;
	std::vector<Oberbau> oberbau;
	std::vector<Weiche> weichen;

	int n() const { return static_cast<int>(x.size()); }
	double laenge() const { return n() - 1.0; }
	int ix(double u) const { return static_cast<int>(klemm(std::floor(u + 0.5), 0, n() - 1)); }

	Punkt at(double u) const
	{
		u = klemm(u, 0, n() - 1.001);
		const int i = static_cast<int>(std::floor(u));
		const double t = u - i;
		return {misch(x[i], x[i + 1], t), misch(y[i], y[i + 1], t), misch(z[i], z[i + 1], t), misch(h[i], h[i + 1], t), i};
	}
	// q Meter rechts der Achse
	Punkt neben(double u, double q, double hoehe = 0) const
	{
		Punkt p = at(u);
		p.x += std::cos(p.h) * q;
		p.z += std::sin(p.h) * q;
		p.y += hoehe;
		return p;
	}
	// Neigung über 8 m, bergauf positiv
	double steig(double u) const
	{
		const int i = static_cast<int>(klemm(std::floor(u + 0.5), 4, n() - 5));
		return (y[i + 4] - y[i - 4]) / 8.0;
	}
	double tempoBei(double u) const { const double v = tempo[ix(u)]; return v > 0 ? v : 30.0; }
	double kruemmung(double u) const { return k[ix(u)]; }
	bool imTunnel(double u) const { return tunnel[ix(u)] == 1; }
};
} // namespace lb
