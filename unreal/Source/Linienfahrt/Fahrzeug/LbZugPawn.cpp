#include "Fahrzeug/LbZugPawn.h"
#include "Camera/CameraComponent.h"
#include "Components/InputComponent.h"
#include "Components/SpotLightComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Engine/Engine.h"
#include "Engine/StaticMesh.h"
#include "EngineUtils.h"
#include "GameFramework/PlayerController.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "Welt/LbStrecke.h"
#include "Welt/LbUmrechnung.h"

ALbZugPawn::ALbZugPawn()
{
	PrimaryActorTick.bCanEverTick = true;
	Wurzel = CreateDefaultSubobject<USceneComponent>(TEXT("Wurzel"));
	RootComponent = Wurzel;
	Kam = CreateDefaultSubobject<UCameraComponent>(TEXT("Kamera"));
	Kam->SetupAttachment(Wurzel);
	Kam->SetUsingAbsoluteLocation(true);
	Kam->SetUsingAbsoluteRotation(true);
	Kam->SetFieldOfView(75);
	Licht = CreateDefaultSubobject<USpotLightComponent>(TEXT("Scheinwerfer"));
	Licht->SetupAttachment(Wurzel);
	Licht->SetUsingAbsoluteLocation(true);
	Licht->SetUsingAbsoluteRotation(true);
	Licht->SetIntensityUnits(ELightUnits::Candelas);
	Licht->SetIntensity(9000); // angenommen
	Licht->SetAttenuationRadius(12000);
	Licht->SetOuterConeAngle(24);
	Licht->SetInnerConeAngle(9);
}

void ALbZugPawn::BeginPlay()
{
	Super::BeginPlay();
	for (TActorIterator<ALbStrecke> It(GetWorld()); It; ++It) { Strecke = *It; break; }
	const lb::Gleis* G = Strecke ? Strecke->Gleis(Richtung) : nullptr;
	if (!G)
	{
		UE_LOG(LogTemp, Error, TEXT("Linienfahrt: Im Level fehlt ein LbStrecke-Objekt oder dessen Daten"));
		return;
	}
	const bool Lang = Zugart == ELbZug::M8D_MB4_M8D;
	Zug = std::make_unique<lb::Zug>(*G, Lang ? lb::zugM8DMB4() : lb::zugM8D2());
	Zug->u = Start;

	FString Csv;
	FFileHelper::LoadFileToString(Csv, *(FPaths::ProjectContentDir() / TEXT("Daten/fahrzeuge.csv")));
	if (!lb::modellAusCsv(TCHAR_TO_UTF8(*Csv), Lang ? "m8dmb4" : "m8d2", Modell)) UE_LOG(LogTemp, Error, TEXT("Linienfahrt: fahrzeuge.csv fehlt oder ist unlesbar"));
	auto Neu = [this](const std::string& Datei) {
		const FString N = UTF8_TO_TCHAR(Datei.c_str());
		UStaticMeshComponent* C = NewObject<UStaticMeshComponent>(this);
		C->SetupAttachment(Wurzel);
		C->SetUsingAbsoluteLocation(true);
		C->SetUsingAbsoluteRotation(true);
		C->SetCollisionEnabled(ECollisionEnabled::NoCollision);
		C->RegisterComponent();
		if (UStaticMesh* M = LoadObject<UStaticMesh>(nullptr, *FString::Printf(TEXT("/Game/Modelle/%s/%s.%s"), *N, *N, *N))) C->SetStaticMesh(M);
		else UE_LOG(LogTemp, Warning, TEXT("Linienfahrt: Modell /Game/Modelle/%s fehlt, bitte Werkzeuge/unreal_einrichten.py ausführen"), *N);
		return C;
	};
	for (const lb::Teil& T : Modell.teile) Kaesten.Add(Neu(T.datei));
	for (const lb::Drehgestell& D : Modell.gestelle) Gestelle.Add(Neu(D.datei));
	Stellen();
	if (APlayerController* P = Cast<APlayerController>(GetController())) P->SetInputMode(FInputModeGameOnly());
}

double ALbZugPawn::Kmh() const { return Zug ? FMath::Abs(Zug->v) * 3.6 : 0; }
double ALbZugPawn::Limit() const { return Zug ? Zug->tempolimit() : 0; }
double ALbZugPawn::Hebel() const { return Zug ? Zug->b.hebel : 0; }
FString ALbZugPawn::NaechsterHalt(double& Meter) const
{
	Meter = 0;
	const FLbHaltestelle* H = Strecke && Zug ? Strecke->NaechsterHalt(Richtung, Zug->u) : nullptr;
	if (!H) return TEXT("");
	Meter = (H->Von + H->Bis) / 2 + Zug->art->laenge / 2 - Zug->u;
	return H->Name;
}

void ALbZugPawn::SetupPlayerInputComponent(UInputComponent* E)
{
	Super::SetupPlayerInputComponent(E);
	auto T = [E](const FKey& K, EInputEvent Ev, TFunction<void()> F) {
		FInputKeyBinding B(FInputChord(K), Ev);
		B.KeyDelegate.GetDelegateForManualSet().BindLambda([F]() { F(); });
		E->KeyBindings.Add(B);
	};
	T(EKeys::W, IE_Pressed, [this]() { bVor = true; });
	T(EKeys::W, IE_Released, [this]() { bVor = false; });
	T(EKeys::S, IE_Pressed, [this]() { bZurueck = true; });
	T(EKeys::S, IE_Released, [this]() { bZurueck = false; });
	T(EKeys::X, IE_Pressed, [this]() { if (Zug) Zug->b.hebel = 0; });
	T(EKeys::F, IE_Pressed, [this]() { if (Zug && FMath::Abs(Zug->v) < .15) Zug->b.feder = !Zug->b.feder; });
	T(EKeys::T, IE_Pressed, [this]() { TuerTaste(); });
	T(EKeys::SpaceBar, IE_Pressed, [this]() { Not(); });
	T(EKeys::L, IE_Pressed, [this]() { Licht->ToggleVisibility(); });
	T(EKeys::K, IE_Pressed, [this]() { bKameraDrehtMit = !bKameraDrehtMit; });
	T(EKeys::One, IE_Pressed, [this]() { Ansicht(1); });
	T(EKeys::Two, IE_Pressed, [this]() { Ansicht(2); });
	T(EKeys::Three, IE_Pressed, [this]() { Ansicht(3); });
	T(EKeys::Zero, IE_Pressed, [this]() { Ansicht(10); });
	T(EKeys::MouseScrollUp, IE_Pressed, [this]() { Abstand = FMath::Max(4.0, Abstand * .88); });
	T(EKeys::MouseScrollDown, IE_Pressed, [this]() { Abstand = FMath::Min(160.0, Abstand * 1.14); });
	E->BindAxisKey(EKeys::MouseX).AxisDelegate.GetDelegateForManualSet().BindLambda([this](float V) { Gier += V * 2.2; });
	E->BindAxisKey(EKeys::MouseY).AxisDelegate.GetDelegateForManualSet().BindLambda([this](float V) { Nick = FMath::Clamp(Nick + V * 2.2, -88.0, 88.0); });
}

void ALbZugPawn::Ansicht(int32 N)
{
	Sicht = N;
	Gier = 0;
	Nick = N == 1 ? -4 : N == 3 ? -14 : 0;
	if (N == 10) { Frei = Kam->GetComponentLocation(); }
	if (Zug) KursFest = FMath::RadiansToDegrees(Zug->gleis->at(Zug->u).h);
}

void ALbZugPawn::TuerTaste()
{
	if (!Zug || !Strecke || FMath::Abs(Zug->v) > .15) return;
	if (bTuerZiel) { bTuerZiel = false; return; }
	double M = 0;
	NaechsterHalt(M);
	if (FMath::Abs(M) < 7) { bTuerZiel = true; Zug->b.hebel = FMath::Min(Zug->b.hebel, 0.0); }
	else if (GEngine) GEngine->AddOnScreenDebugMessage(2, 3, FColor::Yellow, TEXT("Keine Haltestelle, Türen bleiben gesperrt"));
}

void ALbZugPawn::Not() { if (Zug) { Zug->b.notbremse = !Zug->b.notbremse; if (Zug->b.notbremse) Zug->b.hebel = FMath::Min(Zug->b.hebel, 0.0); } }

void ALbZugPawn::Tick(float Dt)
{
	Super::Tick(Dt);
	if (!Zug) return;
	if (Sicht != 10)
	{
		if (bVor) { Zug->b.hebel = FMath::Min(1.0, Zug->b.hebel + Dt * .8); if (Zug->b.hebel > .02) Zug->b.feder = false; }
		if (bZurueck) Zug->b.hebel = FMath::Max(-1.0, Zug->b.hebel - Dt * .8);
	}
	TuerAuf = FMath::Clamp(TuerAuf + (bTuerZiel ? Dt / 1.6 : -Dt / 1.9), 0.0, 1.0);
	Zug->b.tuerenZu = TuerAuf < .02 && !bTuerZiel;
	// fester Rechenschritt wie im bisherigen Spiel, unabhängig von der Bildrate
	constexpr double Schritt = 1.0 / 60;
	Rest = FMath::Min(Rest + Dt, .25);
	while (Rest >= Schritt) { Zug->schritt(Schritt); Rest -= Schritt; }
	Stellen();
	Kamera(Dt);
	if (GEngine)
	{
		double M = 0;
		const FString H = NaechsterHalt(M);
		GEngine->AddOnScreenDebugMessage(1, .2f, FColor::White, FString::Printf(TEXT("%.0f km/h   Limit %.0f   Hebel %+.0f %%   %s   %s in %.0f m   %s"), Kmh(), Limit(), Hebel() * 100, Zug->b.feder ? TEXT("Feststellbremse") : Zug->b.notbremse ? TEXT("Notbremse") : TEXT(""), *H, M, TuerAuf > 0 ? TEXT("Türen offen") : TEXT("")));
	}
}

void ALbZugPawn::Stellen()
{
	// Zwischen zwei Rechenschritten weiterrechnen, sonst ruckelt das Bild
	lb::stelleZug(*Zug->gleis, Modell, Zug->u + Zug->v * Rest, LageT, LageD);
	for (int32 i = 0; i < Kaesten.Num(); ++i) Kaesten[i]->SetWorldTransform(lbue::Lage(LageT[i]));
	for (int32 i = 0; i < Gestelle.Num(); ++i) Gestelle[i]->SetWorldTransform(lbue::Lage(LageD[i]));
	if (!LageT.empty())
	{
		const FTransform K = lbue::Lage(LageT[0]);
		Licht->SetWorldLocationAndRotation(K.TransformPosition(FVector(0, -40, 100)), (K.TransformVectorNoScale(FVector(0, -1, -.05))).Rotation());
	}
}

void ALbZugPawn::Kamera(float Dt)
{
	if (LageT.empty()) return;
	const FTransform K = lbue::Lage(LageT[0]);
	const double Kurs = K.TransformVectorNoScale(FVector(0, -1, 0)).Rotation().Yaw;
	if (bKameraDrehtMit || (Sicht == 1 && KursFest == 0)) KursFest = Kurs;
	const FRotator Blick(Nick, KursFest + Gier, 0);
	if (Sicht == 1) Kam->SetWorldLocationAndRotation(K.TransformPosition(FVector(0, 142, 220)), Blick); // Auge des Fahrers
	else if (Sicht == 2) Kam->SetWorldLocationAndRotation(K.TransformPosition(FVector(30, 700, 255)), Blick); // Fahrgastraum
	else if (Sicht == 3)
	{
		const FVector Ziel = K.TransformPosition(FVector(0, 1200, 200));
		Kam->SetWorldLocationAndRotation(Ziel - Blick.Vector() * Abstand * 100, Blick);
	}
	else
	{
		const FRotator F(Nick, Gier, 0);
		Frei += F.Vector() * ((bVor ? 1 : 0) - (bZurueck ? 1 : 0)) * Dt * Abstand * 60;
		Kam->SetWorldLocationAndRotation(Frei, F);
	}
}
