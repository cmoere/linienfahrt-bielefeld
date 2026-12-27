// Lädt die Gleisdaten und zeichnet Schienen, Schwellen und Schotter beider Richtungsgleise in Abschnitten
#pragma once
#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "Kern/LbGleis.h"
#include "LbStrecke.generated.h"

class UProceduralMeshComponent;
class UInstancedStaticMeshComponent;
class UMaterialInterface;

USTRUCT(BlueprintType)
struct FLbHaltestelle
{
	GENERATED_BODY()
	UPROPERTY(BlueprintReadOnly, Category = "Linienfahrt") FString Name;
	UPROPERTY(BlueprintReadOnly, Category = "Linienfahrt") int32 Richtung = 1;
	UPROPERTY(BlueprintReadOnly, Category = "Linienfahrt") double Von = 0;
	UPROPERTY(BlueprintReadOnly, Category = "Linienfahrt") double Bis = 0;
	UPROPERTY(BlueprintReadOnly, Category = "Linienfahrt") int32 Seite = 1;
};

UCLASS()
class LINIENFAHRT_API ALbStrecke : public AActor
{
	GENERATED_BODY()

public:
	ALbStrecke();
	virtual void OnConstruction(const FTransform& Transform) override;
	virtual void BeginPlay() override;

	// Abschnitt, der gezeichnet wird, in Metern der Richtung Senne. 0 bis 0 zeichnet alles
	UPROPERTY(EditAnywhere, Category = "Linienfahrt") double Von = 5000;
	UPROPERTY(EditAnywhere, Category = "Linienfahrt") double Bis = 6400;
	// Aus, wenn die Umgebung aus dem bisherigen Spiel importiert ist: dort sind Gleise schon enthalten
	UPROPERTY(EditAnywhere, Category = "Linienfahrt") bool bGleiseZeichnen = true;
	UPROPERTY(EditAnywhere, Category = "Linienfahrt") TObjectPtr<UMaterialInterface> Stahl;
	UPROPERTY(EditAnywhere, Category = "Linienfahrt") TObjectPtr<UMaterialInterface> Schotter;
	UPROPERTY(EditAnywhere, Category = "Linienfahrt") TObjectPtr<UMaterialInterface> Beton;
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Linienfahrt") TArray<FLbHaltestelle> Haltestellen;

	const lb::Gleis* Gleis(int32 Richtung);
	const FLbHaltestelle* NaechsterHalt(int32 Richtung, double U) const;

private:
	bool Laden();
	void Zeichnen(const lb::Gleis& G, double A, double E);
	UPROPERTY() TObjectPtr<UProceduralMeshComponent> Netz;
	UPROPERTY() TObjectPtr<UInstancedStaticMeshComponent> Schwellen;
	lb::Gleis Senne, Schildesche;
	int32 Abschnitt = 0;
	bool bGeladen = false;
};
