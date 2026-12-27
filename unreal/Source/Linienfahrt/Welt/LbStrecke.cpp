#include "Welt/LbStrecke.h"
#include "Components/InstancedStaticMeshComponent.h"
#include "Engine/StaticMesh.h"
#include "Kern/LbLaden.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "ProceduralMeshComponent.h"
#include "UObject/ConstructorHelpers.h"
#include "Welt/LbUmrechnung.h"

static std::string DatenLesen(const TCHAR* Name)
{
	TArray<uint8> B;
	const FString P = FPaths::ProjectContentDir() / TEXT("Daten") / Name;
	if (!FFileHelper::LoadFileToArray(B, *P))
	{
		UE_LOG(LogTemp, Error, TEXT("Linienfahrt: %s fehlt"), *P);
		return {};
	}
	return std::string(reinterpret_cast<const char*>(B.GetData()), B.Num());
}

ALbStrecke::ALbStrecke()
{
	PrimaryActorTick.bCanEverTick = false;
	Netz = CreateDefaultSubobject<UProceduralMeshComponent>(TEXT("Netz"));
	RootComponent = Netz;
	Netz->bUseAsyncCooking = true;
	Schwellen = CreateDefaultSubobject<UInstancedStaticMeshComponent>(TEXT("Schwellen"));
	Schwellen->SetupAttachment(Netz);
	static ConstructorHelpers::FObjectFinder<UStaticMesh> Wuerfel(TEXT("/Engine/BasicShapes/Cube.Cube"));
	if (Wuerfel.Succeeded()) Schwellen->SetStaticMesh(Wuerfel.Object);
}

bool ALbStrecke::Laden()
{
	if (bGeladen) return true;
	Senne.richtung = 1;
	Schildesche.richtung = -1;
	std::string F;
	if (!lb::gleisAusCsv(DatenLesen(TEXT("gleis_senne.csv")), Senne, &F) || !lb::gleisAusCsv(DatenLesen(TEXT("gleis_schildesche.csv")), Schildesche, &F))
	{
		UE_LOG(LogTemp, Error, TEXT("Linienfahrt: Gleisdaten unlesbar, %s"), UTF8_TO_TCHAR(F.c_str()));
		return false;
	}
	const std::string W = DatenLesen(TEXT("weichen.csv"));
	lb::weichenAusCsv(W, Senne);
	lb::weichenAusCsv(W, Schildesche);

	Haltestellen.Reset();
	const std::string HText = DatenLesen(TEXT("haltestellen.csv"));
	TArray<FString> Zeilen;
	FString(UTF8_TO_TCHAR(HText.c_str())).ParseIntoArrayLines(Zeilen);
	for (int32 i = 1; i < Zeilen.Num(); ++i)
	{
		TArray<FString> T;
		Zeilen[i].ParseIntoArray(T, TEXT(";"), false);
		if (T.Num() < 6) continue;
		FLbHaltestelle H;
		H.Name = T[1];
		H.Richtung = FCString::Atoi(*T[2]);
		H.Von = FCString::Atod(*T[3]);
		H.Bis = FCString::Atod(*T[4]);
		H.Seite = FCString::Atoi(*T[5]);
		Haltestellen.Add(H);
	}
	bGeladen = true;
	return true;
}

const lb::Gleis* ALbStrecke::Gleis(int32 Richtung) { return Laden() ? (Richtung > 0 ? &Senne : &Schildesche) : nullptr; }

const FLbHaltestelle* ALbStrecke::NaechsterHalt(int32 Richtung, double U) const
{
	const FLbHaltestelle* B = nullptr;
	for (const FLbHaltestelle& H : Haltestellen)
		if (H.Richtung == Richtung && H.Bis > U - 2 && (!B || H.Von < B->Von)) B = &H;
	return B;
}

void ALbStrecke::OnConstruction(const FTransform& T)
{
	Super::OnConstruction(T);
	Netz->ClearAllMeshSections();
	Schwellen->ClearInstances();
	Abschnitt = 0;
	if (!Laden() || !bGleiseZeichnen) return;
	if (Beton) Schwellen->SetMaterial(0, Beton);
	const bool Alles = Bis <= Von;
	Zeichnen(Senne, Alles ? 0 : Von, Alles ? Senne.laenge() : Bis);
	// Gegenrichtung: dieselbe Stelle über den nächsten Gleispunkt suchen
	auto Nah = [this](double U) {
		const lb::Punkt P = Senne.at(U);
		int B = 0;
		double D = 1e18;
		for (int i = 0; i < Schildesche.n(); i += 2)
		{
			const double Q = FMath::Square(Schildesche.x[i] - P.x) + FMath::Square(Schildesche.z[i] - P.z);
			if (Q < D) { D = Q; B = i; }
		}
		return static_cast<double>(B);
	};
	Zeichnen(Schildesche, Alles ? 0 : Nah(Bis), Alles ? Schildesche.laenge() : Nah(Von));
}

void ALbStrecke::BeginPlay()
{
	Super::BeginPlay();
	Laden();
}

void ALbStrecke::Zeichnen(const lb::Gleis& G, double A, double E)
{
	// Querschnitte in Metern: seitlich zur Gleisachse, Höhe über Schienenoberkante. Meterspur, Schienenkopf 72 mm breit (S49, angenähert)
	const TArray<FVector2D> Schiene = {{-.036, -.149}, {-.036, -.01}, {-.026, 0}, {.026, 0}, {.036, -.01}, {.036, -.149}};
	const TArray<FVector2D> Bett = {{-2.1, -.62}, {-1.35, -.20}, {1.35, -.20}, {2.1, -.62}};
	const double Stueck = 100;
	for (double S = A; S < E; S += Stueck)
	{
		const double Ende = FMath::Min(E, S + Stueck);
		auto Band = [&](const TArray<FVector2D>& Q, double Mitte, UMaterialInterface* M, double Kachel) {
			TArray<FVector> P, N;
			TArray<FVector2D> UV;
			TArray<int32> I;
			TArray<FProcMeshTangent> T;
			const int32 Reihen = FMath::CeilToInt(Ende - S) + 1, K = Q.Num() - 1;
			for (int32 r = 0; r < Reihen; ++r)
			{
				const double U = FMath::Min(Ende, S + r);
				const lb::Punkt O = G.at(U);
				const FVector Rechts(FMath::Cos(O.h), FMath::Sin(O.h), 0), Vorn(FMath::Sin(O.h), -FMath::Cos(O.h), G.steig(U));
				for (int32 k = 0; k < K; ++k)
				{
					const FVector2D D = Q[k + 1] - Q[k];
					const FVector No = (Rechts * -D.Y + FVector::UpVector * D.X).GetSafeNormal();
					for (int32 e = 0; e < 2; ++e)
					{
						const FVector2D& W = Q[k + e];
						P.Add(lbue::Ort(O.x, O.y, O.z) + Rechts * (Mitte + W.X) * 100 + FVector::UpVector * W.Y * 100);
						N.Add(No);
						UV.Add(FVector2D(U / Kachel, (W.X + Mitte) / Kachel));
						T.Add(FProcMeshTangent(Vorn.GetSafeNormal(), false));
					}
				}
			}
			for (int32 r = 0; r + 1 < Reihen; ++r)
				for (int32 k = 0; k < K; ++k)
				{
					const int32 a = (r * K + k) * 2, b = a + 1, c = a + K * 2, d = c + 1;
					I.Append({a, c, b, b, c, d});
				}
			Netz->CreateMeshSection(Abschnitt, P, I, N, UV, TArray<FColor>(), T, false);
			if (M) Netz->SetMaterial(Abschnitt, M);
			++Abschnitt;
		};
		for (double q : {-.536, .536}) Band(Schiene, q, Stahl, 1.0);
		const lb::Oberbau O = G.oberbau[G.ix((S + Ende) / 2)];
		if (O == lb::Oberbau::Strasse) continue; // Rillenschiene in der Fahrbahn: kein Schotter, keine sichtbaren Schwellen
		Band(Bett, 0, Schotter, 2.0);
		TArray<FTransform> L;
		for (double U = S; U < Ende; U += .65)
		{
			const lb::Punkt Q = G.at(U);
			L.Add(FTransform(FRotator(0, FMath::RadiansToDegrees(Q.h), 0), lbue::Ort(Q.x, Q.y - .235, Q.z), FVector(1.9, .24, .17)));
		}
		Schwellen->AddInstances(L, false, true);
	}
}
