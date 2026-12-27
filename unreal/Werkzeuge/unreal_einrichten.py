# Richtet das Projekt im Unreal-Editor ein: Modelle importieren, Level "Prototyp" anlegen.
# Im Editor: Werkzeuge (Tools) > Python-Skript ausführen (Execute Python Script) > diese Datei wählen
# Noch nie in Unreal ausgeführt. Geschrieben nach der Python-Schnittstelle der Engine.
import json
import os
import unreal

PROJEKT = unreal.Paths.convert_relative_path_to_full(unreal.Paths.project_dir())
QUELLE = os.path.join(PROJEKT, "Modelle")
assets = unreal.AssetToolsHelpers.get_asset_tools()
edit = unreal.EditorAssetLibrary


def grundmaterial(name, art):
    """Farbe = Bild mal Eckfarbe. Der glTF-Import übernimmt Eckfarben nicht in jedem Fall, darum eigene Materialien"""
    pfad = "/Game/Materialien/" + name
    if edit.does_asset_exist(pfad):
        return unreal.load_asset(pfad)
    m = assets.create_asset(name, "/Game/Materialien", unreal.Material, unreal.MaterialFactoryNew())
    lib = unreal.MaterialEditingLibrary
    bild = lib.create_material_expression(m, unreal.MaterialExpressionTextureSampleParameter2D, -800, 0)
    bild.set_editor_property("parameter_name", "Bild")
    bild.set_editor_property("texture", unreal.load_asset("/Engine/EngineResources/WhiteSquareTexture"))
    ecke = lib.create_material_expression(m, unreal.MaterialExpressionVertexColor, -800, 300)
    mal = lib.create_material_expression(m, unreal.MaterialExpressionMultiply, -500, 50)
    lib.connect_material_expressions(bild, "RGB", mal, "A")
    lib.connect_material_expressions(ecke, "", mal, "B")
    lib.connect_material_property(mal, "", unreal.MaterialProperty.MP_BASE_COLOR)
    for i, (n, w, ziel) in enumerate((("Rauheit", 0.9, unreal.MaterialProperty.MP_ROUGHNESS), ("Metall", 0.0, unreal.MaterialProperty.MP_METALLIC), ("Deckkraft", 0.3, unreal.MaterialProperty.MP_OPACITY))):
        if n == "Deckkraft" and art != "glas":
            continue
        k = lib.create_material_expression(m, unreal.MaterialExpressionScalarParameter, -800, 450 + i * 120)
        k.set_editor_property("parameter_name", n)
        k.set_editor_property("default_value", w)
        lib.connect_material_property(k, "", ziel)
    if art == "maske":
        m.set_editor_property("blend_mode", unreal.BlendMode.BLEND_MASKED)
        lib.connect_material_property(bild, "A", unreal.MaterialProperty.MP_OPACITY_MASK)
    if art == "glas":
        m.set_editor_property("blend_mode", unreal.BlendMode.BLEND_TRANSLUCENT)
        m.set_editor_property("translucency_lighting_mode", unreal.TranslucencyLightingMode.TLM_SURFACE_PER_PIXEL_LIGHTING)
    m.set_editor_property("two_sided", art != "fest")
    lib.recompile_material(m)
    edit.save_loaded_asset(m)
    return m


def materialien():
    """Liest Modelle/materialien.json und legt je Eintrag eine Materialinstanz an"""
    datei = os.path.join(QUELLE, "materialien.json")
    if not os.path.isfile(datei):
        return {}
    with open(datei, encoding="utf-8") as f:
        werte = json.load(f)
    eltern = {a: grundmaterial("M_" + a.capitalize(), a) for a in ("fest", "maske", "glas")}
    lib = unreal.MaterialEditingLibrary
    o = {}
    for name, w in werte.items():
        pfad = "/Game/Materialien/Instanzen/" + name
        if edit.does_asset_exist(pfad):
            o[name] = unreal.load_asset(pfad)
            continue
        mi = assets.create_asset(name, "/Game/Materialien/Instanzen", unreal.MaterialInstanceConstant, unreal.MaterialInstanceConstantFactoryNew())
        lib.set_material_instance_parent(mi, eltern[w["art"]])
        if w["bild"]:
            bild = "/Game/Materialien/Bilder/" + w["bild"]
            if not edit.does_asset_exist(bild):
                for endung in (".png", ".jpg"):
                    quelle = os.path.join(QUELLE, "Bilder", w["bild"] + endung)
                    if os.path.isfile(quelle):
                        t = unreal.AssetImportTask()
                        t.filename = quelle
                        t.destination_path = "/Game/Materialien/Bilder"
                        t.automated = True
                        t.save = True
                        assets.import_asset_tasks([t])
            if edit.does_asset_exist(bild):
                lib.set_material_instance_texture_parameter_value(mi, "Bild", unreal.load_asset(bild))
        lib.set_material_instance_scalar_parameter_value(mi, "Rauheit", w["rauheit"])
        lib.set_material_instance_scalar_parameter_value(mi, "Metall", w["metall"])
        if w["art"] == "glas":
            lib.set_material_instance_scalar_parameter_value(mi, "Deckkraft", w["deckkraft"])
        edit.save_loaded_asset(mi)
        o[name] = mi
    unreal.log("{} Materialien".format(len(o)))
    return o


def importieren():
    mat = materialien()
    dateien = sorted(f for f in os.listdir(QUELLE) if f.endswith(".glb")) if os.path.isdir(QUELLE) else []
    if not dateien:
        unreal.log_warning("Ordner Modelle ist leer. Das ZIP mit den Modellen dorthin entpacken")
    for f in dateien:
        name = os.path.splitext(f)[0]
        ziel = "/Game/Modelle/" + name
        if edit.does_directory_exist(ziel):
            continue
        t = unreal.AssetImportTask()
        t.filename = os.path.join(QUELLE, f)
        t.destination_path = ziel
        t.automated = True
        t.replace_existing = True
        t.save = True
        assets.import_asset_tasks([t])
        # Ein Teil kann aus mehreren Netzen bestehen, für den Zug wird daraus eines
        netze = [unreal.load_asset(p) for p in edit.list_assets(ziel, recursive=True) if isinstance(unreal.load_asset(p), unreal.StaticMesh)]
        unreal.log("{}: {} Netze".format(name, len(netze)))
        if len(netze) == 1 and netze[0].get_name() != name:
            edit.rename_loaded_asset(netze[0], ziel + "/" + name)
        for n in netze:
            s = n.get_editor_property("nanite_settings")
            s.enabled = name.startswith("Umgebung")
            n.set_editor_property("nanite_settings", s)
            for i, platz in enumerate(n.get_editor_property("static_materials")):
                neu = mat.get(str(platz.get_editor_property("material_slot_name"))) or mat.get(str(platz.get_editor_property("imported_material_slot_name")))
                if neu:
                    n.set_material(i, neu)
            edit.save_loaded_asset(n)


def level():
    pfad = "/Game/Karten/Prototyp"
    les = unreal.get_editor_subsystem(unreal.LevelEditorSubsystem)
    akt = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
    if edit.does_asset_exist(pfad):
        les.load_level(pfad)
        return
    les.new_level(pfad)
    neu = lambda k, x=0, y=0, z=0: akt.spawn_actor_from_class(k, unreal.Vector(x, y, z))
    sonne = neu(unreal.DirectionalLight)
    sonne.set_actor_rotation(unreal.Rotator(roll=0, pitch=-42, yaw=35), False)
    s = sonne.light_component
    s.set_editor_property("atmosphere_sun_light", True)
    s.set_intensity(75000.0)
    neu(unreal.SkyAtmosphere)
    himmel = neu(unreal.SkyLight)
    himmel.light_component.set_editor_property("real_time_capture", True)
    neu(unreal.VolumetricCloud)
    neu(unreal.ExponentialHeightFog)
    pp = neu(unreal.PostProcessVolume)
    pp.set_editor_property("unbound", True)
    e = pp.get_editor_property("settings")
    e.set_editor_property("override_auto_exposure_min_brightness", True)
    e.set_editor_property("auto_exposure_min_brightness", 2.0)
    e.set_editor_property("override_auto_exposure_max_brightness", True)
    e.set_editor_property("auto_exposure_max_brightness", 14.0)
    pp.set_editor_property("settings", e)
    strecke = neu(unreal.load_class(None, "/Script/Linienfahrt.LbStrecke"))
    umgebung = 0
    if edit.does_directory_exist("/Game/Modelle"):
        for p in edit.list_assets("/Game/Modelle", recursive=True):
            if "/Umgebung" not in p:
                continue
            m = unreal.load_asset(p)
            if isinstance(m, unreal.StaticMesh):
                a = akt.spawn_actor_from_object(m, unreal.Vector(0, 0, 0))
                a.set_folder_path("Umgebung")
                umgebung += 1
    # Die Umgebung bringt ihre Gleise mit
    strecke.set_editor_property("b_gleise_zeichnen", umgebung == 0)
    neu(unreal.PlayerStart, 0, 0, 20000)
    les.save_current_level()
    unreal.log("Level angelegt, {} Umgebungsteile".format(umgebung))


importieren()
level()
