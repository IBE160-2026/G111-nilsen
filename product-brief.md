# Product Brief: RecipeMate

Dette er versjon 3 av briefen (desember 2026). Den første versjonen beskrev MVP-en. Denne versjonen beskriver appen slik den er bygget nå, med alle funksjoner, i Epic 1–7. Den opprinnelige MVP-briefen ligger i git-historikken.

## Executive Summary

RecipeMate er en digital matlagingsassistent for oppskrifter som finnes på nettet, og for oppskrifter brukeren skriver eller limer inn selv. Brukeren limer inn en lenke. RecipeMate henter oppskriften og viser ingredienser og fremgangsmåte i et fast, oversiktlig format som er det samme uansett hvilken nettside oppskriften kommer fra.

Brukeren velger hvor mange porsjoner maten skal lages til, og alle mengder regnes om automatisk. RecipeMate gir også forslag som kan forbedre retten, og brukeren velger selv hvilke som skal tas i bruk. Oppskriftene kan lagres på en egen konto, sorteres i mapper, merkes, vurderes, og legges inn i en ukemeny. Fra ukemenyen lages én samlet handleliste. Under selve matlagingen finnes en kokemodus med ett steg om gangen og tidtakere.

Appen er på norsk, fungerer på mobil, nettbrett og pc, kan legges på hjemskjermen og har lys og mørk modus.

## The Problem

Mange som lager mat hjemme bruker oppskrifter fra ulike nettsider. Det gir flere vanlige frustrasjoner:

- **Ulik oppbygging:** Oppskrifter fra ulike nettsider er satt opp på forskjellige måter, ofte med lange tekster og reklame. Brukeren må lete etter ingrediensene og fremgangsmåten hver gang.
- **Feil antall porsjoner:** Oppskriften er laget for et annet antall personer enn brukeren trenger. Da må mengdene regnes om for hånd, noe som tar tid og lett gir feil.
- **Ulike mål:** Amerikanske oppskrifter bruker cups, ounces (oz) og pounds (lb), som må regnes om til dl og gram.
- **Usikkerhet om forbedringer:** Brukeren lurer på om retten kunne blitt bedre, men vet ikke hva som passer til akkurat denne oppskriften.
- **Oppskrifter blir borte:** Gode oppskrifter lagres som bokmerker, skjermbilder eller åpne faner, eller de glemmes.
- **Planlegging og handling:** Å bestemme hva man skal ha til middag, og å finne ut hva man må kjøpe til hele uka, gjøres for hånd.
- **Mobil på kjøkkenet:** Fete fingre og små skjermer gjør det vanskelig å følge en lang oppskrift og holde styr på tiden.

## The Solution

RecipeMate samler hele flyten på ett sted:

1. **Hent:** Brukeren limer inn en lenke, limer inn oppskriften som tekst, skriver den inn selv, eller importerer en fil.
2. **Les:** Oppskriften vises i et fast format med bilde, ingredienser og nummererte steg.
3. **Tilpass:** Brukeren velger antall porsjoner og ønsket mål (som i oppskriften, dl eller gram).
4. **Forbedre:** Forslag til hvordan retten kan bli bedre, som brukeren selv tar i bruk eller hopper over.
5. **Ta vare på:** Oppskriften lagres, legges i mapper, merkes og vurderes.
6. **Planlegg:** Oppskrifter legges på dagene i en ukemeny, og én handleliste lages for hele uka.
7. **Lag maten:** Kokemodus viser ett steg om gangen i stor tekst, med ingrediensene steget bruker og tidtakere.
8. **Følg med:** Appen husker hva som er laget, hvor ofte, og viser statistikk.

## What Makes This Different

- **Bygger på oppskrifter brukeren allerede har funnet.** RecipeMate lager ikke nye oppskrifter, men gjør eksisterende oppskrifter enklere å bruke og tilpasse.
- **Forslag knyttet til den konkrete oppskriften.** Forslagene gjelder retten brukeren ser på, ikke generelle matlagingstips. Originalen endres aldri.
- **Alt i én flyt.** Import, skalering, forslag, organisering, ukemeny, handleliste og matlaging henger sammen.
- **Fungerer uten nøkler og uten nett til mye av bruken.** Forslag finnes også uten språkmodell, og handlelisten kan krysses av uten nett.
- **Norsk fra start til slutt.** Grensesnitt, mål, feilmeldinger og oversettelse av engelske oppskrifter er på norsk.
- **Egne bilder, ikke andres.** Appen lagrer ikke bilder fra kildesidene, men brukeren kan laste opp bilder av egne retter.

Konkurrentlandskapet er kartlagt i `_bmad-output/planning-artifacts/research-og-avklaringer.md`. Paprika, AnyList, Recipe Keeper og Samsung Food har import og skalering, så disse funksjonene alene skiller ikke RecipeMate ut. Forskjellen ligger i forslag knyttet til oppskriften, i en enkel flyt på norsk.

## Who This Serves

**Primærbrukere:** Hjemmekokker som bruker oppskrifter fra nettet og ofte må tilpasse dem, for eksempel når de lager mat til et annet antall personer enn oppskriften er laget for.

**Typisk bruker:** En student som lager mat til seg selv og noen få andre, ofte på mobil eller nettbrett på kjøkkenbenken, og som har liten erfaring med å justere krydder og smak på egen hånd.

**Sekundærbrukere:** Personer som lager mat sammen, deler oppskriftssamlingen og handler fra de samme handlelistene (se «Deling» og «Handleliste»).

## Alt du kan gjøre i RecipeMate

Oversikten under er delt etter hvor i appen funksjonen finnes (19 deler). Alle funksjoner er bygget og testet. Hva som krever konto, står i avsnittet «Konto og innlogging».

### 1. Forsiden (`/`)

- Lese hva appen gjør, hvordan den virker (tre steg) og hva mer den kan.
- Trykke på den store knappen «Hent en oppskrift».
- Gå rett til Hent en oppskrift, Oppskrifter, Ukemeny, Handleliste, Mapper og Favoritter via kort.
- Bruke raden «Og dessuten» med snarveier til «Hva kan jeg lage?», Middagsforslag, Statistikk, Deling, Eksport og import og Nylig slettet.
- Velge selv hvilke snarveier som vises, med «Tilpass» og «Ferdig».
- Uten innlogging står det øverst at man må lage konto eller logge inn.

### 2. Få en oppskrift inn i appen

**Hente fra en lenke (`/importer`).**
- Lime inn en lenke og trykke «Hent oppskrift». Appen leser oppskriftsdata (schema.org, JSON-LD) fra siden.
- Lenker uten `https://` (for eksempel «www.matprat.no/…») fungerer, og sporingsparametere (`utm_*`, `fbclid` og lignende) fjernes.
- Er oppskriften allerede lagret, får du beskjed og en lenke til den i stedet for en ny henting.
- Hvis siden ikke har oppskriftsdata, ikke kan hentes eller lenken er ugyldig, får du en tydelig norsk melding med årsak og en knapp til «Legg inn selv».
- Lenken står igjen i feltet når noe feiler, så den kan rettes.
- Oppgir siden ikke antall porsjoner, spør appen hvor mange oppskriften er laget for («Oppgi antall porsjoner»). Antallet kan endres senere med «endre».
- Lange tekster avkortes (se «Grenser og regler»), og HTML, bilder og skript fra kildesiden tas aldri med.
- Skjemaet virker også uten JavaScript.
- Kilden vises som «Hentet fra …» med lenke til originalen.
- Kan brukes uten konto. En import uten innlogging kan åpnes av alle med lenken til den lagres, og ryddes bort etter et døgn.

**Legge inn selv (`/ny`).**
- Skrive tittel, antall porsjoner, ingredienser (én per linje) og steg (ett per linje).
- Dele ingredienser og steg i deler ved å skrive navnet med kolon på egen linje («Deig:», «Fyll:», «Kake:», «Glasur:»).
- La antall porsjoner stå tomt og skrive «utbytte» i stedet («ca. 12 boller», «1 langpanne»).
- Oppgi tid i minutter (1–1440).
- Ingredienslinjene tolkes til mengde, enhet og navn, så de kan skaleres. Hvert felt får en egen melding hvis noe må rettes.
- Ingrediensnavn og hver setning i stegene får stor forbokstav automatisk, også i oppskrifter som er hentet fra nettet.

**Lime inn tekst (`/lim-inn`).**
- Lime inn en oppskrift fra en melding, en PDF eller en bok og trykke «Lag utkast». Appen fyller ut tittel, porsjoner, tid, ingredienser og steg i skjemaet «Legg inn selv».
- Under «Sjekk utkastet» retter du det som ikke stemmer og trykker «Lagre oppskrift». Finner appen ingen tittel eller ingredienser, sier den fra.
- Overskriftene «Ingredienser» og «Fremgangsmåte» i teksten gir best resultat.

**Importere en sikkerhetskopi.**
- Legge inn en fil du har eksportert fra RecipeMate, også på en annen konto (se «Eksport og import»).

### 3. Oppskriftssiden (`/oppskrift/<id>`)

**Visning.**
- Stort bilde øverst (hvis oppskriften har et eget bilde), stor tittel og en infolinje med kilde, tid og antall porsjoner eller utbytte.
- Ingredienser med mengder og nummererte steg i fast format. På stor skjerm står ingrediensene til venstre og stegene til høyre.
- Deloverskrifter («Deig», «Fyll») i sennepsgult, og store stegnummer.
- Kryss av ingredienser og steg mens du lager maten. Avkrysningen lagres ikke, og tømmes når du forlater siden.
- Linjer appen ikke kan tolke («salt og pepper») vises som de står.
- Kilden («Hentet fra Matprat») er en lenke som åpner originalen i ny fane. Oppskrifter du har skrevet selv, står som «Lagt inn selv».
- Oppskrifter som ikke er lagret, kan åpnes og brukes fullt ut før du bestemmer deg for å lagre dem.

**Porsjoner og mål.**
- Velge 0,5 til 50 porsjoner med − og +, i halve steg, ved å skrive tallet, eller med glidebryteren. «Tilbakestill» går tilbake til oppskriftens eget antall.
- Alle mengder regnes om med faste regler (se «Skalering»).
- Velge «Vis mengder i»: som i oppskriften, volum (dl) eller vekt (gram). Cups, ounces (oz) og pounds (lb) regnes om, og vanlige varer regnes mellom dl og gram (merket «ca.»).
- Sist valgte antall huskes på lagrede oppskrifter.

**Forslag (`Få forslag`).**
- Få 1–3 forslag med begrunnelse, for eksempel å hvile røren eller bruke sitron til fisk.
- Uten språkmodellnøkkel lages enkle forslag av faste regler (merket «Enkle forslag»). Med nøkkel lager en språkmodell forslag til akkurat denne oppskriften.
- Ta i bruk ett eller flere forslag, eller hopp over. De du tar i bruk lagres med oppskriften og vises merket «Forslag» i ingredienslisten og inne i riktig steg, også i kokemodus og handlelisten.
- Et forslag som innfører en ny ingrediens, gir også en linje i ingredienslisten.
- «Fjern» tar et forslag bort igjen. Originalen endres aldri.
- Er språkmodellen opptatt, får du enkle forslag i stedet for en feil. Feiler det likevel, kan du trykke «Prøv igjen».
- Forslagene du har tatt i bruk, står samlet under «Dine valgte forslag». Råd som ikke hører til en bestemt ingrediens eller et steg, står under «Forslag til retten».

**Verktøylinjen.**
- **Kokemodus:** hovedknappen (se under).
- **Rediger:** endre tittel, porsjoner, utbytte, tid, ingredienser og steg i samme skjema som «Legg inn selv». Ingrediensene tolkes på nytt når du lagrer, og «Avbryt» går tilbake uten endringer. Mappe, favoritt og kilde beholdes.
- **Bilde:** legge til, bytte eller fjerne et eget bilde.
- **Mer:** «Lag egen variant» og «Skriv ut».
- **Hent tid fra kilden:** for oppskrifter som ble importert uten tid.

**Lagre og organisere (lagre-linjen nederst).**
- Lagre-linjen følger med nederst på skjermen når du ruller, og bekrefter hver handling med en kort melding («Lagret.», «Lagret i Hverdag.», «Lagt til i favoritter.»).
- **Lagre:** legge oppskriften i samlingen. Uten innlogging står det «Logg inn for å lagre», og du kommer tilbake til oppskriften etter innlogging.
- **Favoritt:** hjerteknapp.
- **Mappe:** «Lagre i mappe» med valg av eksisterende mappe, «Ingen mappe» eller «Ny mappe».
- **Slett:** med en bekreftelsesdialog som sier at oppskriften kan hentes tilbake. Rett etter slettingen kommer en «Angre»-knapp (se også «Nylig slettet»).

**Egne bilder.**
- Laste opp et bilde av retten (JPG, PNG eller WebP, opptil 10 MB). Appen sjekker hva fila faktisk er, gjør bildet mindre (lengste side 1600 px), lagrer det som WebP og fjerner skjulte data som GPS-posisjon.
- Bildet vises øverst på oppskriften og som et lite utsnitt på kortene.
- Bare du og de du deler samlingen med kan se bildet.

**Egen informasjon på oppskriften.**
- **Notater:** fritekst opptil 2000 tegn («brukte halv sukker»).
- **Passer til:** din egen vurdering («2 sultne»), opptil 60 tegn. Endrer ikke mengdene.
- **Merkelapper:** inntil 10 egne, hver opptil 30 tegn. De vises på kortene og finnes i søk og filter. En merkelapp du fjerner, kan settes tilbake med «Angre».
- **Vurdering:** 1–5 stjerner, med «Fjern vurdering».
- **Laget i dag:** logger at du har laget retten. Appen teller hvor mange ganger og husker sist laget. «Angre» setter antall og dato tilbake.
- **Se statistikk:** lenke fra «Sist laget».

**Oversettelse.**
- «Oversett til norsk» vises automatisk på oppskrifter som ser engelske ut (krever språkmodellnøkkel). Tittel, ingredienser, steg og deloverskrifter oversettes, og cups, tbsp, tsp, oz, lb og Fahrenheit blir norske mål.
- Bytt mellom «Original» og «Norsk», og «Oversett på nytt». Originalen endres aldri.
- Handleliste, «Hva kan jeg lage?» og ukemeny bruker den norske versjonen når den er slått på.

**Oppskrifter som er delt med deg.**
- Øverst står «Delt av …» og at du kan se oppskriften, men ikke endre den. Verktøy for å endre, lagre og slette vises ikke.
- «Kopier til min samling» lager en «Kopi av …» i din egen samling, som du kan endre fritt.

**Egen variant.**
- «Lag egen variant» kopierer en lagret oppskrift til «Kopi av …» og åpner redigeringen, slik at originalen er uendret.

**Utskrift.**
- «Skriv ut» gir en ren utskrift med tittel, kilde (med adresse), porsjoner, ingredienser med avkrysningsbokser og steg i én kolonne, uten meny, knapper, forslag og notater.

### 4. Kokemodus

- Ett steg om gangen i stor tekst, med fremdrift («Steg 2 av 6»), «Forrige», «Neste» og «Ferdig». Piltastene til venstre og høyre blar også.
- Forslag du har tatt i bruk, står merket i stegene og ingrediensene.
- Viser ingrediensene som steget bruker («I dette steget») og alle ingredienser for valgt antall porsjoner.
- Skjermen holdes våken.
- **Tidtakere:** tider i stegteksten («10–15 minutter», «1 time og 30 minutter», «en halv time») blir knapper som starter en nedtelling. Flere tidtakere kan gå samtidig. Juster med −1/+1/+5 min, eller avbryt.
- Når tiden er ute: beskjed, gjentatte pip, vibrasjon, systemvarsel (hvis tillatt) og blinkende fanetittel. «Test lyden» sjekker at lyden virker.
- «Avslutt» går tilbake til oppskriften.

### 5. Oppskrifter (samlingen, `/oppskrifter`)

- Se alle lagrede oppskrifter som kort med tittel, kilde (eller «Lagt inn selv»), mappe, tid, stjerner, merkelapper, et lite bilde og et hjerte.
- Trykke på hjertet for å markere favoritt uten å åpne oppskriften.
- **Søk** i tittel, kilde, mappe, merkelapper og ingredienser. Antall treff vises («3 av 12 oppskrifter»), og passer ingen, får du «Nullstill søk».
- **Filtrere** på «Bare favoritter», mappe og merkelapp.
- **Sortere** etter sist lagret, sist laget, mest laget, høyest vurdering og alfabetisk.
- Ved tittelen: **Hva kan jeg lage?**, **Middagsforslag** og **Lag handleliste**. Under «Mer»: **Statistikk**, **Deling** og **Nylig slettet**.
- Er samlingen tom, vises en forklaring med knappene «Legg inn selv» og «Importer din første oppskrift».
- Den gamle adressen `/samlingen` sender deg videre hit.

### 6. Mapper (`/mapper`)

- Opprette, gi nytt navn til og slette mapper (1–40 tegn, unike uten hensyn til store og små bokstaver, også æ, ø og å).
- Se antall oppskrifter i hver mappe og åpne en mappe for å se oppskriftene.
- En oppskrift ligger i høyst én mappe, og legges i en mappe fra oppskriftssiden. Mappenavnet står på kortet etter kilden («Matprat · Hverdag»).
- Sletter du en mappe, blir oppskriftene liggende i samlingen uten mappe. «Angre» rett etterpå gjenoppretter mappen med de samme oppskriftene.

### 7. Favoritter (`/favoritter`)

- Se alle favoritter som kort. Avmarkerer du en favoritt her, forsvinner kortet.
- Favoritt er uavhengig av mappe og beholdes ved redigering.

### 8. Ukemeny (`/ukemeny`)

- Se uka dag for dag, med «i dag» markert, og bla med «Forrige uke» og «Neste uke».
- Søke etter en lagret oppskrift og legge den på en dag, med eget antall porsjoner om ønskelig. Flere retter per dag er mulig.
- «Fjern» tar en rett bort, og «Angre» setter den tilbake. Hver endring minner deg om å lagre uka.
- **Lagre uka:** endringene samles til du trykker «Lagre uka». Ulagrede endringer vises tydelig.
- «Lag handleliste for uka» lager handlelisten av det som er lagret.
- **Alle uker:** oversikt over alle planlagte uker, nyeste først, med rettene. Hver uke har en egen side med menyen i korte trekk, «Se handlelisten for uka» og «Endre uka».

### 9. Handleliste (`/handleliste`)

- Er satt opp for denne uka og bygges av ukemenyen. Bla mellom uker, eller velg oppskrifter selv. Er uka tom, lenker siden til «Planlegg uka».
- Velg oppskrifter (med søk) og antall porsjoner for hver.
- Listen «Du må kjøpe» slår sammen like varer fra flere oppskrifter og viser hvilke oppskrifter hver vare hører til. Velg mengder som i oppskriften, i dl eller i gram.
- Krysse av varer og kopiere listen («Kopier listen»), for eksempel til en melding eller et notat.
- Valg og avkrysninger som ikke er lagret, nullstilles når du forlater siden. Lagrede uker, lagrede lister og «Har hjemme» beholdes.
- **Har hjemme:** merk en vare som «Har hjemme», eller skriv inn selv det du har (salt, olje, opptil 60 tegn). Slike varer skjules fra listen, og appen viser hvor mange som er skjult. «Legg tilbake» setter en vare på listen igjen, og «Tøm listen» (med bekreftelse) fjerner alt etter en handletur.
- **Lagre handlelisten:** gi den et navn (høyst 60 tegn, høyst 50 lagrede lister). Lagrede lister åpnes og slettes under «Lagrede handlelister».
- **Uten nett:** mens du ser listen lagres varer og avkrysninger i nettleseren, og «Du er frakoblet»-siden viser listen med avkrysning, når den sist ble oppdatert og hvor mange varer som er igjen. Listen slettes fra enheten når du logger ut.
- Avkrysninger for en uke lagres per uke, og avkrysninger i en lagret liste huskes for listen.
- **Delt med deg:** handlelistene til dem som deler samlingen med deg, både handlelisten for uka og de lagrede listene. Dere ser og krysser av i den samme listen, og den andres avkrysninger kommer fram av seg selv innen noen sekunder. Du kan endre oppskrifter og porsjoner og lagre listen hos eieren, men bare med oppskrifter fra eierens samling, og bare eieren kan slette den. Hver av dere har sin egen «Har hjemme».

### 10. Hva kan jeg lage? (`/hva-kan-jeg-lage`)

- Skriv hva du har hjemme (samme liste som på handlelisten).
- Legg til og fjern ting på listen direkte på siden.
- Oppskriftene grupperes som «Kan lages nå», «Mangler 1–2 ting» og «Mangler flere ting». Hver oppskrift viser hvor mye du har («Har 5 av 7») og hva som mangler, eller «Du har alt du trenger».
- Vann, salt og pepper regnes ikke som mangler, og «mel» passer også til «hvetemel» og «maismel».

### 11. Middagsforslag (`/middagsforslag`)

- «Foreslå en middag» trekker en tilfeldig oppskrift fra samlingen. «Foreslå en annen» gir alltid en annen.
- Filtrer på bare favoritter, på tid (alle, opptil 30 eller opptil 60 minutter) og på mapper (alle mapper, én eller flere mapper, eller «Uten mappe»). Valgene huskes.
- Appen viser hvor mange oppskrifter den trekker blant, og sier fra hvis bare én eller ingen passer.
- «Åpne oppskriften» går rett til forslaget.

### 12. Statistikk (`/statistikk`)

- Nøkkeltall: antall oppskrifter, ganger laget, favoritter og planlagte middager.
- «Laget oftest», «Sist laget», «Best vurdert», «Oftest i ukemenyen» og hvor mange oppskrifter du aldri har laget.
- Snittvurdering, snittid og hvor mange av oppskriftene som er vurdert.
- Fordeling på mapper, merkelapper og kilder.
- Velg periode: siste 30 dager, i år eller alt.

### 13. Nylig slettet (`/nylig-slettet`)

- Slettede oppskrifter ligger her i 7 dager, med hvor lenge det er igjen.
- «Angre» rett etter sletting eller «Hent tilbake» her gir oppskriften tilbake med alt innhold, også bilde, mappe, merkelapper og notater.
- «Slett for godt» fjerner den med en gang, etter bekreftelse.

### 14. Deling (`/delt`)

- Invitere en annen RecipeMate-konto på e-post (høyst 20 personer) til å se samlingen din.
- Mottakeren godtar eller avslår under «Delt med deg», ser oppskriftene dine og kan **kopiere** dem til sin egen samling, men ikke endre dine.
- Mottakeren får også tilgang til handlelistene dine og kan krysse av og lagre dem (se «Handleliste»).
- Begge parter kan avslutte delingen. Personen må ha en konto fra før.

### 15. Eksport og import (`/sikkerhetskopi`)

- **Eksport:** last ned alle lagrede oppskrifter som én fil, med mapper, merkelapper, notater og vurdering.
- **Import:** legg en slik fil inn igjen, også på en annen konto (opptil 5 MB). Oppskrifter du allerede har (samme tittel og kilde) hoppes over, og du får beskjed om hvor mange som ble lagt til og hoppet over.
- Bildene tas ikke med i filen.

### 16. Konto og innlogging

- Lag konto med e-post og passord (minst 8 tegn) på `/ny-konto`, og logg inn og ut.
- Hver konto har egne oppskrifter, mapper, favoritter, handlelister, ukemeny og «Har hjemme». Bare eieren (og de eieren deler med) kan se dem.
- Passordet må ha 8–200 tegn. Finnes e-posten fra før, får du beskjed om å logge inn i stedet.
- Innloggingen varer i 30 dager. Feil e-post og feil passord gir samme melding, og for mange forsøk gir en pause på et kvarter.
- Etter innlogging kommer du tilbake til siden du var på.
- Den første kontoen som lages, overtar oppskriftene som lå i appen fra før kontoer fantes.
- I toppmenyen vises en rund forbokstav (e-posten vises når man holder over).
- Uten konto kan man hente en oppskrift, skalere den, bruke kokemodus og få forslag. Resten krever innlogging.
- Det finnes ikke «glemt passord» ennå.

### 17. Installerbar app og uten nett

- Appen kan legges på hjemskjermen (manifest og grønne ikoner) og åpnes uten nettleserlinje.
- Uten nett vises «Du er frakoblet», og handlelisten kan krysses av.
- Ingen oppskrifter eller brukerdata lagres på telefonen, bortsett fra handlelisten.

### 18. Feilmeldinger, tomme sider og opprydding

- Alle feil har en norsk melding med årsak og hva du kan gjøre: ugyldig lenke, siden kunne ikke hentes, ingen oppskrift på siden, allerede lagret, noe i skjemaet må rettes, fant ikke oppskriften eller mappen, fikk ikke laget forslag eller oversatt, og må logge inn.
- Tomme sider (ingen oppskrifter, mapper, favoritter, uker, handlelister eller slettede oppskrifter) forklarer hva som skal stå der, med en knapp videre.
- Sider som krever konto, viser «Logg inn for å se dette» med knappene «Logg inn» og «Lag konto».
- Appen rydder selv: oppskrifter som ble hentet men aldri lagret, slettes etter et døgn, bilder ingen oppskrift bruker lenger, fjernes, og oppskrifter i «Nylig slettet» er borte etter 7 dager.

### 19. Utseende og tilgjengelighet

- Lys og mørk modus som følger enhetens innstilling. Overskrifter og oppskriftsnavn i Young Serif, resten i Inter.
- Fungerer fra 360 px (mobil) og opp til stor skjerm.
- Tastaturbruk og skjermleserstøtte: synlig fokus, tilstander som ikke bæres av farge alene, minst 44 px trykkflater og kontrast etter WCAG. Alle sidene testes automatisk mot WCAG 2.1 AA med axe-core, i lys og mørk modus (se `docs/tilgjengelighet.md`).
- Alle tekster er på norsk (bokmål).

## Skalering

Skalering er appens viktigste regel. Mengden multipliseres med nytt antall porsjoner delt på oppskriftens antall. Regnestykket går alltid ut fra originalmengdene.

- Enheten beholdes, med mindre brukeren velger «Vis mengder i» dl eller gram. Da regnes cups, ounces og pounds om, og vanlige varer regnes mellom dl og gram (merket «ca.»).
- Brøker vises som ½, ¼, ¾, ⅓ og ⅔ når verdien ligger innenfor ca. 5 %. Ellers vises desimaltall med komma og høyst én desimal.
- Udelelige ingredienser (egg, løk, hvitløksfedd) rundes til nærmeste hele tall, minst 1, og merkes «ca.».
- Gram og milliliter over 100 avrundes til to gjeldende sifre, og under 100 til hele tall.
- Tekst uten tall («en klype», «etter smak») endres ikke. Mengdeområder («2–3 ss») skaleres i begge ender.
- Norsk desimalkomma og brøktegn (0,5 / ½ / 1/2) forstås ved lesing. Linjer som ikke kan tolkes vises uendret.

| Original (for 4) | Til | Resultat |
|---|---|---|
| 400 g mel | 6 | 600 g mel |
| ½ ts salt | 6 | ¾ ts salt |
| 1 ½ dl fløte | 2 | ¾ dl fløte |
| 2 egg | 3 | 2 egg (ca.) |
| 2–3 ss sukker | 8 | 4–6 ss sukker |
| en klype salt | 8 | en klype salt |
| 750 g potet | 3 | 560 g potet |

## Grenser og regler

| Hva | Grense |
|---|---|
| Porsjoner | 0,5–50, i halve steg |
| Tittel / ingrediens / steg | 200 / 300 / 2000 tegn (lengre tekst avkortes med «…») |
| Antall ingredienser / steg | 100 / 100 per oppskrift |
| Mappenavn | 1–40 tegn |
| Merkelapper | 10 per oppskrift, 30 tegn hver |
| Notater / «Passer til» | 2000 / 60 tegn |
| Tid / utbytte | 1–1440 minutter / 100 tegn |
| «Har hjemme» | 60 tegn per vare |
| Passord | 8–200 tegn |
| Vurdering | 1–5 stjerner |
| Bilde | JPG, PNG eller WebP, opptil 10 MB |
| Lagrede handlelister | 50, navn opptil 60 tegn |
| Deling | høyst 20 personer |
| Nylig slettet | 7 dager |
| Sikkerhetskopi | opptil 5 MB |
| Import fra lenke | 10 sekunder, opptil 2 MB |
| Forslag fra språkmodell | opptil 10 kall i minuttet |
| Innlogging | 10 feil passord per e-post eller 30 forsøk per klient gir 15 minutters pause |
| Nye kontoer | 10 forsøk per klient i timen |

## Sikkerhet og personvern

- Passord lagres som scrypt-hash med eget salt. Innloggingen er en tilfeldig nøkkel i en `httpOnly`-cookie.
- Import fra lenke avviser adresser som peker til maskinen selv eller private nett, følger omdirigeringer med ny kontroll og leser aldri HTML fra kilden, bare tekstfelt.
- Bilder sjekkes, gjøres mindre og renses for skjulte data. Bare eieren og de eieren deler med, kan se dem.
- Sikkerhetshoder mot innramming og filtype-gjetting, og omdirigering etter innlogging går bare til sider i appen.
- Appen viser alltid kilde og lenke til originalen og lagrer ikke bilder fra andre sider. Oppskriftene er til personlig bruk.
- Hele oversikten står i `docs/sikkerhet.md`.

## Teknisk retning

- Webapp med Next.js 16 og TypeScript, SQLite (Drizzle) som database, zod for validering, Vitest og Playwright for testing.
- Appen kjører lokalt med `npm install` og `npm run dev`, uten databaseserver, konto eller nøkkel.
- Forslag og oversettelse ligger bak egne grensesnitt. Uten nøkkel brukes regelbaserte forslag, og med `LLM_API_KEY` i `.env.local` brukes en språkmodell (standard `claude-haiku-5-5`, kan byttes med `LLM_MODEL`).
- Importen kan kjøres mot lagrede sider med `IMPORT_SOURCE=fixtures`, for demo og tester.
- Egne bilder ligger i `data/bilder` (eller `PHOTO_DIR`) og tas ikke med i sikkerhetskopien.
- CI på GitHub kjører lint, typekontroll, formatsjekk, enhetstester, bygg og ende-til-ende-tester. Sakene i `issues/` speiles som GitHub-issues.

## Success Criteria

Opprinnelig ble MVP-en vurdert med en brukertest med fem oppgaver og fem testbrukere, der minst 80 % skulle fullføre hver oppgave uten hjelp: importere en oppskrift, skalere den, bruke et forslag, lagre i mappe og favoritt, og finne den igjen. Ende-til-ende-testene dekker de samme brukerreisene (UJ-1 til UJ-3), og i tillegg ukemeny, handleliste, kokemodus og tidtaker, deling, sikkerhetskopi, frakoblet bruk og tastaturbruk, ved 360 og 1280 px, og tilgjengelighet på alle sidene.

## Ikke bygget ennå

- Offentlig lenke til én oppskrift (uten at mottakeren har konto).
- «Glemt passord» (krever e-postutsending).
- Stemmestyring i kokemodus (utsatt).
- Import av oppskrifter fra bilder, kostholdspreferanser og allergier, og ingredienssubstitusjoner.
- Oversettelse til andre språk enn norsk, og et grensesnitt på andre språk enn norsk.
- Bilder følger ikke med i sikkerhetskopien.

Åpne saker står i `issues/` og i `_bmad-output/implementation-artifacts/deferred-work.md`.

## Vision

På sikt skal RecipeMate være det faste stedet brukeren samler og bruker oppskriftene sine, uansett hvor de kommer fra. Samlingen skal gradvis bli brukerens egen kokebok: oppskrifter som er tilpasset husholdningen, justert etter smak og lette å finne igjen. RecipeMate skal også hjelpe med planlegging og innkjøp, med forslag som tar hensyn til brukerens behov og preferanser, slik at brukeren får brukt mindre tid på praktiske detaljer og mer ut av oppskriftene de allerede liker.
