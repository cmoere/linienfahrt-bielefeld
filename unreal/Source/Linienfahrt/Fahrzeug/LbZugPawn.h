// Fahrbarer Zug: Rechenkern für die Bewegung, je Wagenteil ein Modell, Tastatursteuerung und vier Ansichten
#pragma once
#include "CoreMinimal.h"
#include "GameFramework/Pawn.h"
#include "Kern/LbLage.h"
#include "Kern/LbZug.h"
#include <memory>
#include "LbZugPawn.generated.h"

class ALbStrecke;
class UCameraComponent;
class USpotLightComponent;
class UStaticMeshComponent;

UENUM(BlueprintType)
enum class ELbZug : uint8
{
	M8D_M8D UMETA(DisplayName = "M8D + M8D"),
	M8D_MB4_M8D UMETA(DisplayName = "M8D + MB4 + M8D")
};

UCLASS()
class LINIENFAHRT_API ALbZugPawn : public APawn
{
	GENERATED_BODY()

public:
	ALbZugPawn();
	virtual void BeginPlay() override;
	virtual void Tick(float Dt) override;
	virtual void SetupPlayerInputComponent(UInputComponent* E) override;

	UPROPERTY(EditAnywhere, Category = "Linienfahrt") ELbZug Zugart = ELbZug::M8D_MB4_M8D;
	UPROPERTY(EditAnywhere, Category = "Linienfahrt") int32 Richtung = 1;
	// Zugspitze beim Start, m auf dem Gleis
	UPROPERTY(EditAnywhere, Category = "Linienfahrt") double Start = 5520;
	// Kamera im Führerstand dreht sich in Bögen mit dem Wagen
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Linienfahrt") bool bKameraDrehtMit = true;

	UFUNCTION(BlueprintPure, Category = "Linienfahrt") double Kmh() const;
	UFUNCTION(BlueprintPure, Category = "Linienfahrt") double Limit() const;
	UFUNCTION(BlueprintPure, Category = "Linienfahrt") double Hebel() const;
	UFUNCTION(BlueprintPure, Category = "Linienfahrt") double Tueren() const { return TuerAuf; }
	UFUNCTION(BlueprintPure, Category = "Linienfahrt") FString NaechsterHalt(double& Meter) const;

private:
	void Stellen();
	void Kamera(float Dt);
	void Ansicht(int32 N);
	void TuerTaste();
	void Not();

	UPROPERTY() TObjectPtr<ALbStrecke> Strecke;
	UPROPERTY() TArray<TObjectPtr<UStaticMeshComponent>> Kaesten;
	UPROPERTY() TArray<TObjectPtr<UStaticMeshComponent>> Gestelle;
	UPROPERTY() TObjectPtr<USceneComponent> Wurzel;
	UPROPERTY() TObjectPtr<UCameraComponent> Kam;
	UPROPERTY() TObjectPtr<USpotLightComponent> Licht;

	std::unique_ptr<lb::Zug> Zug;
	lb::ZugModell Modell;
	std::vector<lb::Lage> LageT, LageD;
	double Rest = 0, TuerAuf = 0;
	bool bTuerZiel = false, bVor = false, bZurueck = false;
	int32 Sicht = 1;
	double Gier = 0, Nick = -4, Abstand = 28, KursFest = 0;
	FVector Frei = FVector::ZeroVector;
};
