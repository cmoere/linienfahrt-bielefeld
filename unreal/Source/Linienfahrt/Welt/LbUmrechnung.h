// Umrechnung zwischen Rechenkern (Meter, x Osten, z Süden, y Höhe) und Unreal (Zentimeter, X Osten, Y Süden, Z Höhe).
// Beide Systeme sind so gewählt, dass nur Achsen getauscht werden, nichts gespiegelt wird.
// Bezugspunkt BEZUG nahe der Streckenmitte hält die Koordinaten klein.
#pragma once
#include "CoreMinimal.h"
#include "Kern/LbLage.h"

namespace lbue
{
inline FVector Ort(double x, double y, double z) { return FVector(x * 100.0, z * 100.0, y * 100.0); }
// Modelle aus dem bisherigen Spiel: lokal x rechts, y hoch, z nach hinten. Nach dem Import gilt X rechts, Y hinten, Z hoch
inline FTransform Lage(const lb::Lage& L)
{
	const FVector Vorn = FVector(L.vx, L.vz, L.neig).GetSafeNormal();
	return FTransform(FRotationMatrix::MakeFromYZ(-Vorn, FVector::UpVector).ToQuat(), Ort(L.x, L.y, L.z));
}
} // namespace lbue
