# Skąd są dźwięki
Wszystko składa `narzedzia/dzwieki.py` (cięcie, strój, odwracanie, warstwy, pętle). Nic nowego nie pobrano z internetu poza kwestiami z edge-tts.

**Nagrania CC0 z freesound.org** (te same co w strzelnicy, numer = strona nagrania): ścieżka 389454, żwir 530589, drewno 543685, trawa 521587, ściółka 683958, oddech 336531 i 367321, buczenie 613565, trafienia w drewno 319226, 319228, 325267, 569722, 319227, 494476, 79391, w ziemię 319222, 319229, w papier 181773, 342541, łuski na metalu 73421, 778012–778014. Kliknięcia, zamki, szafka i płachta: pozostałe pliki z `strzelnica-dla-znajomego/dzwieki-wav` (ich numerów nie ma w tamtym opisie).
- kroki, oddech, trzask, pukanie, papier, klik, latarka, kłódka, sztućce: nagrania po obróbce
- łan (`lan-*`): setki krótkich odcinków ściółki i trawy; piła, zdrapka, skrzypienie: rytmicznie układane odcinki drewna i ściółki; `wrony` = łopot płachty i liście
- Dziad: zwolniony oddech, ziemia i liście; `dziad-krzyk` = zniekształcony głos syntetyczny z wydechem i płachtą
- wibracja: pocięte nagranie buczenia

**Wiatr** (`wiatr-petla`): tło „wąwóz” ze strzelnicy, wygenerowane u nas wcześniej (ACE), nie nagranie.

**Głosy** (`glos-*`, `szept`): edge-tts, pl-PL-MarekNeural i pl-PL-ZofiaNeural, dalej obróbka. Nie naśladują żadnej prawdziwej osoby. Teksty: `glosy.json`.

**Synteza WebAudio** (`js/dzwiek.js`): świerszcze, dron, smyczki, serce, huk1–3, klakson, silnik, pozytywka, szum-radia, studnia-kapie, oba pogłosy.
