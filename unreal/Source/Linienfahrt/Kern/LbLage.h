// Lage aller Wagenteile und Drehgestelle eines Zuges auf dem Gleis. Kästen liegen mit beiden Drehzapfen auf der Achse,
// der Kuppelabstand zwischen den Wagen bleibt auch im Bogen gleich.
#pragma once
#include "LbGleis.h"
#include <string>

namespace lb
{
struct Teil
{
	std::string datei; // Modell in Content/Modelle
	double z0 = 0, len = 0, dreh[2] = {0, 0};
	bool gedreht = false;
	int wagen = 0;
};
struct Drehgestell
{
	std::string datei;
	double z = 0, a = 0.9, r = 0.33; // Mitte ab Zugspitze, halber Achsstand, Radhalbmesser
	int wagen = 0;
};
struct ZugModell
{
	std::vector<Teil> teile;
	std::vector<Drehgestell> gestelle;
};
struct Lage
{
	double x, y, z;
	double vx, vz; // Blickrichtung des Modells in der Ebene (lokale -z-Achse), Länge 1
	double neig; // Steigung in Blickrichtung
};
void stelleZug(const Gleis& g, const ZugModell& m, double uSpitze, std::vector<Lage>& teile, std::vector<Lage>& gestelle);
// Spalten: zug;art;datei;z0;len;dreh1;dreh2;gedreht;wagen;a;r   art 0 Kasten, 1 Drehgestell
bool modellAusCsv(const std::string& text, const std::string& zug, ZugModell& ziel);
} // namespace lb
