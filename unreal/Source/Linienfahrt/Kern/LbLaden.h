// Liest Gleise aus den mitgelieferten CSV-Dateien (Content/Daten). Ohne Unreal nutzbar.
#pragma once
#include "LbGleis.h"
#include <string>

namespace lb
{
// Kopfzeile: u;x;z;y;kurs;kruemmung;tempo;tunnel;oberbau
bool gleisAusCsv(const std::string& text, Gleis& ziel, std::string* fehler = nullptr);
// Kopfzeile: richtung;u;spitz;seite;…
bool weichenAusCsv(const std::string& text, Gleis& ziel);
} // namespace lb
