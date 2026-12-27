using System.IO;
using UnrealBuildTool;

public class Linienfahrt : ModuleRules
{
	public Linienfahrt(ReadOnlyTargetRules Target) : base(Target)
	{
		// Der Rechenkern in Kern/ kommt ohne Unreal-Kopfdateien aus, darum keine erzwungene vorkompilierte Kopfdatei
		PCHUsage = PCHUsageMode.NoPCHs;
		CppStandard = CppStandardVersion.Cpp20;
		PublicIncludePaths.Add(ModuleDirectory);
		PublicDependencyModuleNames.AddRange(new[] { "Core", "CoreUObject", "Engine", "InputCore", "ProceduralMeshComponent" });
		// Streckendaten liegen als lose Dateien neben dem Spiel
		RuntimeDependencies.Add(Path.Combine("$(ProjectDir)", "Content", "Daten", "..."), StagedFileType.UFS);
	}
}
