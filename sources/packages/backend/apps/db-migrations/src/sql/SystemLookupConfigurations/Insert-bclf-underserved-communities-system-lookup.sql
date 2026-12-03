WITH system_user_data AS (
    SELECT
        id
    FROM
        sims.users
    WHERE
        user_name = '8fb44f70-6ce6-11ed-b307-8743a2da47ef@system'
    LIMIT
        1
)
INSERT INTO
    sims.system_lookup_configurations (
        lookup_category,
        lookup_value,
        lookup_key,
        lookup_priority,
        creator
    )
SELECT
    lookup_data.lookup_category,
    lookup_data.lookup_value,
    lookup_data.lookup_key,
    lookup_data.lookup_priority,
    su.id
FROM
    (
        VALUES
            (
                'BCLF underserved community',
                '100 Mile House',
                '100MileHouse',
                1
            ),
            (
                'BCLF underserved community',
                'Ahousat / (Flores Island)',
                'ahousatFloresIsland',
                1
            ),
            (
                'BCLF underserved community',
                'Alert Bay / Namgis First Nation',
                'alertBayNamgisFirstNation',
                1
            ),
            (
                'BCLF underserved community',
                'Alexandria / Alexandria Indian Band / ?Esdilagh',
                'alexandriaAlexandriaIndianBandEsdilagh',
                1
            ),
            (
                'BCLF underserved community',
                'Alexis Creek / Tl''etinqox-T''in Government / Yeneskit''in Government / Yunesti''in',
                'alexisCreekTletinqoxTinGovernmentYeneskitin',
                1
            ),
            (
                'BCLF underserved community',
                'Anahim Lake / Ulkatcho First Nation',
                'anahimLakeUlkatchoFirstNation',
                1
            ),
            (
                'BCLF underserved community',
                'Ashcroft / Cache Creek / Ashcroft Indian Band / Bonaparte Indian Band / Oregon Jack Creek Indian Band',
                'ashcroftCacheCreekAshcroftIndianBandBonaparte',
                1
            ),
            (
                'BCLF underserved community',
                'Atlin / Taku River Tlingit First Nation',
                'atlinTakuRiverTlingitFirstNation',
                1
            ),
            (
                'BCLF underserved community',
                'Balfour / Procter',
                'balfourProcter',
                1
            ),
            (
                'BCLF underserved community',
                'Bamfield / Huu-au-aht First Nation',
                'bamfieldHuuAuAhtFirstNation',
                1
            ),
            (
                'BCLF underserved community',
                'Barriere / Simpcw First Nation / Whispering Pines Indian Band (Clinton Indian Band)',
                'barriereSimpcwFirstNationWhisperingPinesIndianBand',
                1
            ),
            (
                'BCLF underserved community',
                'Bella Bella / Waglisla / Heiltsuk',
                'bellaBellaWaglislaHeiltsuk',
                1
            ),
            (
                'BCLF underserved community',
                'Bella Coola / Nuxalk Nation',
                'bellaCoolaNuxalkNation',
                1
            ),
            (
                'BCLF underserved community',
                'Big White',
                'bigWhite',
                1
            ),
            (
                'BCLF underserved community',
                'Blue River',
                'blueRiver',
                1
            ),
            (
                'BCLF underserved community',
                'Blueberry River First Nation',
                'blueberryRiverFirstNation',
                1
            ),
            (
                'BCLF underserved community',
                'Boston Bar / Boston Bar First Nation / Spuzzum',
                'bostonBarBostonBarFirstNationSpuzzum',
                1
            ),
            (
                'BCLF underserved community',
                'Bridge Lake',
                'bridgeLake',
                1
            ),
            (
                'BCLF underserved community',
                'Burns Lake / Francois Lake',
                'burnsLakeFrancoisLake',
                1
            ),
            (
                'BCLF underserved community',
                'Canal Flats',
                'canalFlats',
                1
            ),
            (
                'BCLF underserved community',
                'Canim Lake / Canim Lake Band',
                'canimLakeCanimLakeBand',
                1
            ),
            (
                'BCLF underserved community',
                'Canoe Creek Band / Dog Creek / Esk''etemc First Nation',
                'canoeCreekBandDogCreekEsketemcFirstNation',
                1
            ),
            (
                'BCLF underserved community',
                'Castlegar',
                'castlegar',
                1
            ),
            (
                'BCLF underserved community',
                'Chase / Scotch Creek / Adams Lake Indian Band / Anglemont / Little Shuswap Indian Band / Neskonlith Indian Band',
                'chaseScotchCreekAdamsLakeIndianBandAnglemontLittle',
                1
            ),
            (
                'BCLF underserved community',
                'Cheslatta',
                'cheslatta',
                1
            ),
            (
                'BCLF underserved community',
                'Chetwynd / Saulteau / Saulteau First Nations',
                'chetwyndSaulteauSaulteauFirstNations',
                1
            ),
            (
                'BCLF underserved community',
                'Christina Lake',
                'christinaLake',
                1
            ),
            (
                'BCLF underserved community',
                'Clearwater',
                'clearwater',
                1
            ),
            (
                'BCLF underserved community',
                'Clinton / Highbar First Nations',
                'clintonHighbarFirstNations',
                1
            ),
            (
                'BCLF underserved community',
                'Cortes Island / Klahoose First Nation',
                'cortesIslandKlahooseFirstNation',
                1
            ),
            (
                'BCLF underserved community',
                'Cranbrook / ?aq''am (St. Mary''s)',
                'cranbrookAqamStMarys',
                1
            ),
            (
                'BCLF underserved community',
                'Crescent Valley',
                'crescentValley',
                1
            ),
            (
                'BCLF underserved community',
                'Creston / Lower Kootenay Band',
                'crestonLowerKootenayBand',
                1
            ),
            (
                'BCLF underserved community',
                'Daajing Giids / Skidegate Band',
                'daajingGiidsSkidegateBand',
                1
            ),
            (
                'BCLF underserved community',
                'Dawson Creek',
                'dawsonCreek',
                1
            ),
            (
                'BCLF underserved community',
                'Dease Lake',
                'deaseLake',
                1
            ),
            (
                'BCLF underserved community',
                'Dease River First Nation',
                'deaseRiverFirstNation',
                1
            ),
            (
                'BCLF underserved community',
                'Doig River',
                'doigRiver',
                1
            ),
            (
                'BCLF underserved community',
                'Edgewood',
                'edgewood',
                1
            ),
            (
                'BCLF underserved community',
                'Elkford',
                'elkford',
                1
            ),
            (
                'BCLF underserved community',
                'Fernie',
                'fernie',
                1
            ),
            (
                'BCLF underserved community',
                'Fort Babine',
                'fortBabine',
                1
            ),
            (
                'BCLF underserved community',
                'Fort Nelson / Fort Nelson First Nation',
                'fortNelsonFortNelsonFirstNation',
                1
            ),
            (
                'BCLF underserved community',
                'Fort St. James / Binche',
                'fortStJamesBinche',
                1
            ),
            (
                'BCLF underserved community',
                'Fort St. John / Taylor',
                'fortStJohnTaylor',
                1
            ),
            (
                'BCLF underserved community',
                'Fort Ware',
                'fortWare',
                1
            ),
            (
                'BCLF underserved community',
                'Fraser Lake',
                'fraserLake',
                1
            ),
            (
                'BCLF underserved community',
                'Galiano Island',
                'galianoIsland',
                1
            ),
            (
                'BCLF underserved community',
                'Gilford Island / Kwikwasut’inuxw Haxwa’mis',
                'gilfordIslandKwikwasutinuxwHaxwamis',
                1
            ),
            (
                'BCLF underserved community',
                'Gold Bridge / Bralorne',
                'goldBridgeBralorne',
                1
            ),
            (
                'BCLF underserved community',
                'Gold River / Mowachaht-Muchalaht First Nation',
                'goldRiverMowachahtMuchalahtFirstNation',
                1
            ),
            (
                'BCLF underserved community',
                'Golden',
                'golden',
                1
            ),
            (
                'BCLF underserved community',
                'Grand Forks',
                'grandForks',
                1
            ),
            (
                'BCLF underserved community',
                'Granisle',
                'granisle',
                1
            ),
            (
                'BCLF underserved community',
                'Grasmere / Tobacco Plains Band',
                'grasmereTobaccoPlainsBand',
                1
            ),
            (
                'BCLF underserved community',
                'Grassy Plains',
                'grassyPlains',
                1
            ),
            (
                'BCLF underserved community',
                'Greenville / Nisga''a Village of Laxgalts''ap',
                'greenvilleNisgaaVillageOfLaxgaltsap',
                1
            ),
            (
                'BCLF underserved community',
                'Greenwood / Midway / Rock Creek / Westbridge',
                'greenwoodMidwayRockCreekWestbridge',
                1
            ),
            (
                'BCLF underserved community',
                'Halfway River',
                'halfwayRiver',
                1
            ),
            (
                'BCLF underserved community',
                'Hartley Bay / Kulkayu / Gitga''at',
                'hartleyBayKulkayuGitgaat',
                1
            ),
            (
                'BCLF underserved community',
                'Hazelton / Gitanmaax Band / Glen Vowell (Sik-e-Dakh) / Hagwilget Village (Tse-kya) / Kispiox Band (Anspayaxw)',
                'hazeltonGitanmaaxBandGlenVowellSikEDakhHagwilget',
                1
            ),
            (
                'BCLF underserved community',
                'Holberg',
                'holberg',
                1
            ),
            (
                'BCLF underserved community',
                'Hornby Island',
                'hornbyIsland',
                1
            ),
            (
                'BCLF underserved community',
                'Hotsprings Cove / Hesquiaht First Nation',
                'hotspringsCoveHesquiahtFirstNation',
                1
            ),
            (
                'BCLF underserved community',
                'Houston',
                'houston',
                1
            ),
            (
                'BCLF underserved community',
                'Hudson''s Hope / West Moberly First Nations',
                'hudsonsHopeWestMoberlyFirstNations',
                1
            ),
            (
                'BCLF underserved community',
                'Invermere / Windermere / ?Akisq''nuk (Akisqnuk) / Shuswap Band',
                'invermereWindermereAkisqnukAkisqnukShuswapBand',
                1
            ),
            (
                'BCLF underserved community',
                'Kaslo',
                'kaslo',
                1
            ),
            (
                'BCLF underserved community',
                'Kelly Lake',
                'kellyLake',
                1
            ),
            (
                'BCLF underserved community',
                'Kimberley',
                'kimberley',
                1
            ),
            (
                'BCLF underserved community',
                'Kincolith / Nisga''a Village of Gingolx',
                'kincolithNisgaaVillageOfGingolx',
                1
            ),
            (
                'BCLF underserved community',
                'Kingcome (Dzawada''enuxw First Nation)',
                'kingcomeDzawadaenuxwFirstNation',
                1
            ),
            (
                'BCLF underserved community',
                'Kitimat / Haisla Nation',
                'kitimatHaislaNation',
                1
            ),
            (
                'BCLF underserved community',
                'Kitkatla / Gitxaala Nation',
                'kitkatlaGitxaalaNation',
                1
            ),
            (
                'BCLF underserved community',
                'Kitsault',
                'kitsault',
                1
            ),
            (
                'BCLF underserved community',
                'Kitwanga (Gitwangak Band) / Gitanyow / Gitsegulka',
                'kitwangaGitwangakBandGitanyowGitsegulka',
                1
            ),
            (
                'BCLF underserved community',
                'Klemtu / Kitasoo Band',
                'klemtuKitasooBand',
                1
            ),
            (
                'BCLF underserved community',
                'Kootenay Bay / Riondel / Crawford Bay',
                'kootenayBayRiondelCrawfordBay',
                1
            ),
            (
                'BCLF underserved community',
                'Kyuquot',
                'kyuquot',
                1
            ),
            (
                'BCLF underserved community',
                'Lasqueti Island',
                'lasquetiIsland',
                1
            ),
            (
                'BCLF underserved community',
                'Lax Kw''alaams (Port Simpson)',
                'laxKwalaamsPortSimpson',
                1
            ),
            (
                'BCLF underserved community',
                'Lhook''uz Dene Nation',
                'lhookuzDeneNation',
                1
            ),
            (
                'BCLF underserved community',
                'Lillooet / Bridge River / Cayoose Creek Indian Band (Sekw''el''was) / Lillooet Indian Band (T''it''q''et) / Xaxli''p First Nation / Xwisten',
                'lillooetBridgeRiverCayooseCreekIndianBandSekwelwas',
                1
            ),
            (
                'BCLF underserved community',
                'Lower Post / Daylu Dena Council (Kaska Dena Council)',
                'lowerPostDayluDenaCouncilKaskaDenaCouncil',
                1
            ),
            (
                'BCLF underserved community',
                'Lytton / Lytton First Nation / Kanaka Bar (T''eqt''''aqtn''mux) / Nicomen Indian Band / Siska Indian Band / Skuppah Indian Band',
                'lyttonLyttonFirstNationKanakaBarTeqtaqtnmuxNicomen',
                1
            ),
            (
                'BCLF underserved community',
                'Mackenzie',
                'mackenzie',
                1
            ),
            (
                'BCLF underserved community',
                'Masset / Old Masset Village Council',
                'massetOldMassetVillageCouncil',
                1
            ),
            (
                'BCLF underserved community',
                'Mayne Island',
                'mayneIsland',
                1
            ),
            (
                'BCLF underserved community',
                'McBride',
                'mcBride',
                1
            ),
            (
                'BCLF underserved community',
                'McLeod Lake Indian Band',
                'mcLeodLakeIndianBand',
                1
            ),
            (
                'BCLF underserved community',
                'Merritt / Coldwater Indian Band / Lower Nicola Indian Band / Upper Nicola Band',
                'merrittColdwaterIndianBandLowerNicolaIndianBand',
                1
            ),
            (
                'BCLF underserved community',
                'Metlakatla',
                'metlakatla',
                1
            ),
            (
                'BCLF underserved community',
                'Middle River',
                'middleRiver',
                1
            ),
            (
                'BCLF underserved community',
                'Miocene',
                'miocene',
                1
            ),
            (
                'BCLF underserved community',
                'Mount Currie',
                'mountCurrie',
                1
            ),
            (
                'BCLF underserved community',
                'Nadleh',
                'nadleh',
                1
            ),
            (
                'BCLF underserved community',
                'Nakusp',
                'nakusp',
                1
            ),
            (
                'BCLF underserved community',
                'Nee Tahi Buhn',
                'neeTahiBuhn',
                1
            ),
            (
                'BCLF underserved community',
                'Nelson',
                'nelson',
                1
            ),
            (
                'BCLF underserved community',
                'Nemaiah Valley / Xeni Gwet''in First Nation Government',
                'nemaiahValleyXeniGwetinFirstNationGovernment',
                1
            ),
            (
                'BCLF underserved community',
                'New Aiyansh (Nisga’a Village of Gitlaxt’aamiks) / Canyon City (Nisga’a Village of Gitwinksihlkw)',
                'newAiyanshNisgaaVillageOfGitlaxtaamiksCanyonCity',
                1
            ),
            (
                'BCLF underserved community',
                'New Denver',
                'newDenver',
                1
            ),
            (
                'BCLF underserved community',
                'Ocean Falls',
                'oceanFalls',
                1
            ),
            (
                'BCLF underserved community',
                'Pavillion / Ts''kw''aylaxw First Nation',
                'pavillionTskwaylaxwFirstNation',
                1
            ),
            (
                'BCLF underserved community',
                'Pender Island',
                'penderIsland',
                1
            ),
            (
                'BCLF underserved community',
                'Port Alice',
                'portAlice',
                1
            ),
            (
                'BCLF underserved community',
                'Port Clements',
                'portClements',
                1
            ),
            (
                'BCLF underserved community',
                'Port Hardy / Gwa''sala-Nakwazda''xw / Kwakiutl First Nation (Kwakwaka''wakw) / Tlatlasikwala First Nation',
                'portHardyGwasalaNakwazdaxwKwakiutlFirstNation',
                1
            ),
            (
                'BCLF underserved community',
                'Port McNeill',
                'portMcNeill',
                1
            ),
            (
                'BCLF underserved community',
                'Port Renfrew / Pacheedaht First Nation',
                'portRenfrewPacheedahtFirstNation',
                1
            ),
            (
                'BCLF underserved community',
                'Prince George / Lheidli Tènneh Nation',
                'princeGeorgeLheidliTennehNation',
                1
            ),
            (
                'BCLF underserved community',
                'Prince Rupert',
                'princeRupert',
                1
            ),
            (
                'BCLF underserved community',
                'Princeton',
                'princeton',
                1
            ),
            (
                'BCLF underserved community',
                'Prophet River First Nation',
                'prophetRiverFirstNation',
                1
            ),
            (
                'BCLF underserved community',
                'Quatsino / Quatsino First Nation',
                'quatsinoQuatsinoFirstNation',
                1
            ),
            (
                'BCLF underserved community',
                'Quesnel',
                'quesnel',
                1
            ),
            (
                'BCLF underserved community',
                'Redstone Reserve',
                'redstoneReserve',
                1
            ),
            (
                'BCLF underserved community',
                'Revelstoke',
                'revelstoke',
                1
            ),
            (
                'BCLF underserved community',
                'Riske Creek / Toosey Band / Tl''esqox',
                'riskeCreekTooseyBandTlesqox',
                1
            ),
            (
                'BCLF underserved community',
                'Rivers Inlet / Oweekeno (Wuikinuxv First Nation)',
                'riversInletOweekenoWuikinuxvFirstNation',
                1
            ),
            (
                'BCLF underserved community',
                'Saik’uz',
                'saikuz',
                1
            ),
            (
                'BCLF underserved community',
                'Salmo',
                'salmo',
                1
            ),
            (
                'BCLF underserved community',
                'Samahquam',
                'samahquam',
                1
            ),
            (
                'BCLF underserved community',
                'Sandspit',
                'sandspit',
                1
            ),
            (
                'BCLF underserved community',
                'Saturna Island',
                'saturnaIsland',
                1
            ),
            (
                'BCLF underserved community',
                'Savary Island',
                'savaryIsland',
                1
            ),
            (
                'BCLF underserved community',
                'Savona / Skeetchestn Indian Band',
                'savonaSkeetchestnIndianBand',
                1
            ),
            (
                'BCLF underserved community',
                'Sayward',
                'sayward',
                1
            ),
            (
                'BCLF underserved community',
                'Seton Portage / Seton Lake / N''Quatqua First Nation / Shalalth / Tsal''alh',
                'setonPortageSetonLakeNQuatquaFirstNationShalalth',
                1
            ),
            (
                'BCLF underserved community',
                'Sirdar',
                'sirdar',
                1
            ),
            (
                'BCLF underserved community',
                'Skatin',
                'skatin',
                1
            ),
            (
                'BCLF underserved community',
                'Skin Tyee',
                'skinTyee',
                1
            ),
            (
                'BCLF underserved community',
                'Slocan Park',
                'slocanPark',
                1
            ),
            (
                'BCLF underserved community',
                'Smithers',
                'smithers',
                1
            ),
            (
                'BCLF underserved community',
                'Sointula',
                'sointula',
                1
            ),
            (
                'BCLF underserved community',
                'Sparwood',
                'sparwood',
                1
            ),
            (
                'BCLF underserved community',
                'Spences Bridge / Cook''s Ferry Indian Band',
                'spencesBridgeCooksFerryIndianBand',
                1
            ),
            (
                'BCLF underserved community',
                'Stellat’en',
                'stellaten',
                1
            ),
            (
                'BCLF underserved community',
                'Stewart',
                'stewart',
                1
            ),
            (
                'BCLF underserved community',
                'Sun Peaks',
                'sunPeaks',
                1
            ),
            (
                'BCLF underserved community',
                'Tachet',
                'tachet',
                1
            ),
            (
                'BCLF underserved community',
                'Tachie',
                'tachie',
                1
            ),
            (
                'BCLF underserved community',
                'Tahsis',
                'tahsis',
                1
            ),
            (
                'BCLF underserved community',
                'Takla Landing / Takla Lake First Nation',
                'taklaLandingTaklaLakeFirstNation',
                1
            ),
            (
                'BCLF underserved community',
                'Tatla Lake / Alexis Creek First Nation (Tsi Del Del)',
                'tatlaLakeAlexisCreekFirstNationTsiDelDel',
                1
            ),
            (
                'BCLF underserved community',
                'Tatlayoko Lake',
                'tatlayokoLake',
                1
            ),
            (
                'BCLF underserved community',
                'Telegraph Creek / Tahltan Band',
                'telegraphCreekTahltanBand',
                1
            ),
            (
                'BCLF underserved community',
                'Terrace / Kitselas First Nation / Kitsumkalum Band',
                'terraceKitselasFirstNationKitsumkalumBand',
                1
            ),
            (
                'BCLF underserved community',
                'Texada Island',
                'texadaIsland',
                1
            ),
            (
                'BCLF underserved community',
                'Tipella (Xa''Xtsa)',
                'tipellaXaXtsa',
                1
            ),
            (
                'BCLF underserved community',
                'Tofino / Tla-O-Qui-Aht First Nations',
                'tofinoTlaOQuiAhtFirstNations',
                1
            ),
            (
                'BCLF underserved community',
                'Trail / Rossland / Fruitvale',
                'trailRosslandFruitvale',
                1
            ),
            (
                'BCLF underserved community',
                'Tsay Keh Dene',
                'tsayKehDene',
                1
            ),
            (
                'BCLF underserved community',
                'Ts’il Kaz Koh (Burns Lake Band)',
                'tsilKazKohBurnsLakeBand',
                1
            ),
            (
                'BCLF underserved community',
                'Tumbler Ridge',
                'tumblerRidge',
                1
            ),
            (
                'BCLF underserved community',
                'Ucluelet / Macoah / Toquaht Nation / Hitacu (Yuułuʔiłʔatḥ)',
                'uclueletMacoahToquahtNationHitacuYuuUIAth',
                1
            ),
            (
                'BCLF underserved community',
                'Valemount',
                'valemount',
                1
            ),
            (
                'BCLF underserved community',
                'Vanderhoof',
                'vanderhoof',
                1
            ),
            (
                'BCLF underserved community',
                'Wardner',
                'wardner',
                1
            ),
            (
                'BCLF underserved community',
                'Wasa',
                'wasa',
                1
            ),
            (
                'BCLF underserved community',
                'Wet’suwet’en (Broman Lake)',
                'wetsuwetenBromanLake',
                1
            ),
            (
                'BCLF underserved community',
                'Williams Lake / Soda Creek Indian Band (Xatsull First Nation)',
                'williamsLakeSodaCreekIndianBandXatsullFirstNation',
                1
            ),
            (
                'BCLF underserved community',
                'Winlaw',
                'winlaw',
                1
            ),
            (
                'BCLF underserved community',
                'Witset (Moricetown)',
                'witsetMoricetown',
                1
            ),
            (
                'BCLF underserved community',
                'Woss',
                'woss',
                1
            ),
            (
                'BCLF underserved community',
                'Woyenne (Lake Babine)',
                'woyenneLakeBabine',
                1
            ),
            (
                'BCLF underserved community',
                'Yekooche',
                'yekooche',
                1
            ),
            (
                'BCLF underserved community',
                'Zeballos / Ehattesaht First Nation / Nuchatlaht Indian Band',
                'zeballosEhattesahtFirstNationNuchatlahtIndianBand',
                1
            )
    ) AS lookup_data(
        lookup_category,
        lookup_value,
        lookup_key,
        lookup_priority
    )
    CROSS JOIN system_user_data su;
