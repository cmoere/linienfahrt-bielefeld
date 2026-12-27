// Längsdynamik der Züge M8D + M8D und M8D + MB4 + M8D. Schienenfahrzeug: Zugkraft über die Leistungsgrenze, Grundwiderstand,
// Bogenwiderstand, Neigung, Haftung zwischen Rad und Schiene, Ruckbegrenzung. Keine Reifen, keine Lenkung, kein Pkw-Modell.
// Belegt: Leermasse, Länge, Leistung, Plätze (moBiel). Angenommen: Bremswerte, Widerstände, Haftwerte, Ruck.
#pragma once
#include "LbGleis.h"

namespace lb
{
enum class Wagen : uint8_t { M8D, M8DGedreht, MB4 };

struct WagenMass
{
	double laenge;
	std::vector<double> dreh; // Drehgestelle ab Wagenspitze
	double achsstand, rad;
};
const WagenMass& mass(Wagen w);

struct ZugArt
{
	const char* name;
	std::vector<Wagen> wagen;
	double leer; // t
	double kw;
	double laenge;
	double aMax; // m/s², leer
	double vMax; // km/h
	int plaetze;
	bool mitBeiwagen() const { return wagen.size() == 3; }
};
// Nur diese beiden Züge sind zugelassen
const ZugArt& zugM8D2();
const ZugArt& zugM8DMB4();

struct Umwelt
{
	double haft = 1.0; // 1 trocken, .78 nass, .56 Schnee
	bool schnee = false;
};

struct Bedienung
{
	double hebel = 0; // -1 Bremsen … 1 Fahren
	bool feder = true; // Feststellbremse
	bool notbremse = false;
	bool zwang = false; // Zwangsbremsung der Zugsicherung
	bool tuerenZu = true;
	bool strom = true; // Fahrdraht und gehobener Stromabnehmer
	int richtung = 1; // 1 vorwärts, -1 rückwärts
	double sand = 0; // Restzeit Sandstreuer in s
};

class Zug
{
public:
	Zug(const Gleis& g, const ZugArt& a) : gleis(&g), art(&a) {}

	const Gleis* gleis;
	const ZugArt* art;
	Umwelt umwelt;
	Bedienung b;

	double u = 0; // Zugspitze auf dem Gleis, m
	double v = 0; // m/s
	double a = 0; // geglättete Beschleunigung
	double kraft = 0; // Zug- oder Bremskraft je Masse, m/s²
	double weg = 0; // m
	int fahrgaeste = 0;
	bool schleudern = false;

	double masse() const { return art->leer + fahrgaeste * 0.07; }
	double zugkraft(double V) const;
	double widerstand(double V) const;
	double bremsMax() const;
	double hang() const;
	double tempolimit() const; // kleinstes Tempo über die ganze Zuglänge
	double bremsweg(double vZiel = 0) const;
	void schritt(double dt);
};

// Lage eines Wagenkastens: beide Drehzapfen liegen auf der Gleisachse
struct Kastenlage
{
	double x, y, z; // Bezugspunkt an der Kastenspitze
	double kurs, neigung;
};
Kastenlage kastenlage(const Gleis& g, double uSpitze, double dreh1, double dreh2);
} // namespace lb
