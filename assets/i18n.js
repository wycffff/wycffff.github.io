// English is written in the page itself. Finnish lives here and replaces the
// tagged elements; scripts translate the labels they write through window.T.
(() => {
  'use strict';
  const FI = {
    // Header and intro
    'skip': 'Siirry sivun sisältöön',
    'nav.work': 'Työt', 'nav.skills': 'Osaaminen', 'nav.about': 'Minusta', 'nav.cv': 'CV', 'nav.contact': 'Yhteys',
    'intro.role': 'Ohjelmistokehittäjä <i>/</i> sovellettu tekoäly',
    'intro.name': '<span class="intro-hello"><span class="w">Hei,</span> <span class="w">olen</span></span> <em class="intro-name"><span class="w">Wei</span> <span class="w">Yechuan.</span></em>',
    'intro.alias': '<span class="w">Voit</span> <span class="w">kutsua</span> <span class="w">minua</span> <em class="w">Willeksi.</em>',
    'intro.message': 'Rakennan tekoälytyökaluja keskusteluihin yli kielirajojen,<br class="wide-break"> teknisten piirustusten lukemiseen ja puhehaastatteluihin.',
    'intro.explore': 'Katso työni', 'intro.cv': 'Katso CV (englanniksi)',
    'intro.w1': 'Tulkkisovellus App Storessa', 'intro.w2t': 'Hitsausagentti', 'intro.w2': 'Lukee putkipiirustuksia',
    'intro.w3': 'Kyselyt puhumalla', 'intro.w4t': 'Opinnäytetyö', 'intro.w4': 'Kärpäsen aivot ohjaavat autoa',

    // Silto
    'si.kicker': 'Oma tuote · iPhone ja Android · tehty yksin',
    'si.subtitle': 'Suomea ja kiinaa puhuvat jakavat yhden puhelimen. Kumpikin puhuu omaa kieltään, ja Silto tulkkaa noin sekunnissa.',
    'si.c1': '<strong>Arkipuhetta on vaikea tunnistaa.</strong> Ihmiset sanovat <i lang="fi">mä oon</i>, eivät <i lang="fi">minä olen</i>. Oikeilla äänitteillä Silto tunnisti sanoja, jotka GPT-Live ohitti.',
    'si.c2': '<strong>Yksi mikrofoni, kaksi kieltä.</strong> Kenenkään ei tarvitse painaa nappia. Silto päättelee jokaisen lauseen käännössuunnan itse.',
    'si.c3': '<strong>Merkitys kulkee lauseesta toiseen.</strong> Suomen <i lang="fi">hän</i> on kiinaksi joko ”hän (mies)” tai ”hän (nainen)”. Silto lukee edellisen lauseen, joten ”siskoni … hän” kääntyy muotoon <span lang="zh">她</span>.',
    'si.m1': 'puheesta käännökseen', 'si.m2': 'oikea käännössuunta',
    'si.store': 'Lataa App Storesta', 'si.visit': 'Avaa silto.fi', 'si.notes': 'Miksi tämä oli vaikeaa',
    'si.n1t': 'Miksi suomen ja kiinan välille on niin vähän työkaluja',
    'si.n1': 'Tulkkaussovellukset tehdään yleensä suurille kielipareille. Suomi ja kiina ovat molemmat koneelle vaikeita, eikä keskustelussa ole aikaa korjata virheitä. Silto on tehty tilanteisiin, joissa tällä on väliä: lääkärissä, koulussa ja asiakaspalvelussa.',
    'si.n2t': 'Arkisen suomen tunnistaminen',
    'si.n2': 'Yleiset puhemallit oppivat enimmäkseen kirjakieltä, joten ne kuulevat puhekieltä väärin ja katkaisevat pitkiä puheenvuoroja. Vertailin puheentunnistimia oikeilla äänitteillä, valitsin Speechmaticsin reaaliaikaisen lääketieteellisen mallin ja säädin, milloin puheenvuoro päättyy. Haastattelussa sairaanhoitaja sanoi <i lang="fi">mä oon</i>; tekstitys muutti sen muotoon <i lang="fi">olen</i>, mutta Silto kirjoitti sen, mitä hän todella sanoi. Samoista yhdeksästä äänitteestä Silto ja Whisper tunnistivat sanoja, jotka GPT-Live ohitti.',
    'si.n2b': 'Vertailun vuoksi: Aalto-yliopiston tutkijat mittasivat keskustelunomaisesta suomesta 48,4 % sanavirheitä vuonna 2016 ja 27,1 % vuonna 2017, eri äänitteillä. <a class="text-link" href="https://www.isca-archive.org/interspeech_2016/enarvi16_interspeech.pdf#page=3">Tutkimus 2016</a> · <a class="text-link" href="https://arxiv.org/abs/1707.04227">Jatkotutkimus 2017</a>',
    'si.n3t': 'Kiinassa ei ole välilyöntejä',
    'si.n3': 'Ohjelmalle kokonainen kiinankielinen kappale voi näyttää yhdeltä pitkältä sanalta. Käytin Unicode-sanajakoa lauseiden rajojen löytämiseen, jotta kääntäjä saa aina kokonaisia ajatuksia.',
    'si.n4t': 'Kuka puhuu?',
    'si.n4': 'Molemmat puhuvat samaan mikrofoniin. Jotta suunta osuisi aina oikein, suunnittelin kolmikerroksisen päätösverkon. Sitten yksinkertaistin sen kahteen kerrokseen – Azuren kielentunnistus ja kielimallin tarkistus – ilman että tarkkuus kärsi: suunta on aina oikein. Käännös näkyy toisen puhujan puolella näyttöä.',
    'si.n5t': 'Teksti, joka ei hypi',
    'si.n5': 'Puheentunnistus korjaa jatkuvasti kuulemaansa. Silto näyttää luonnoksen puheen aikana, kääntää vain vahvistetut lauseet ja vaihtaa rivin huomaamattomasti, jos myöhäinen korjaus saapuu.',
    'si.n6t': 'Yksityiskohdat oikein',
    'si.n6': 'Lääketieteellinen testijoukko tarkistaa kieltolauseet, numerot, annokset ja yksiköt, ja sen tulokset ratkaisivat käännösmallin. Yli 500 automaattista testiä vartioi koko ketjua.',
    'si.n7': 'Suunnittelin ja rakensin kaiken itse: Flutter-sovelluksen, Node.js-palvelimen, puheketjun, käyttäjätilit, Stripe-maksut ja sovelluksen sisäiset ostot. Sovellus on ollut App Storessa joulukuusta 2026. Demo on käsikirjoitettu keskustelu Samsungin Android-puhelimella.',
    'si.full': 'Katso Android-tallenne täysikokoisena', 'si.rec': 'Android-tallenne',

    // Weld
    'we.kicker': 'CoRe-tutkimusryhmä · Turun AMK',
    'we.title': 'Hitsien <span class="weld-title-long">jäljitys</span><em>agentti.</em>',
    'we.lede': 'Jokainen tehdas piirtää putkensa eri tavalla. Tekoälyn konenäkömallit eivät löytäneet hitsejä.',
    'we.c1': '<strong>Jopa GPT-5.5 ohitti yhden.</strong> Kun sille näytettiin kaksi yhteen liitettyä käyrää, se löysi kaksi ulointa liitosta mutta ei keskimmäistä.',
    'we.c2': '<strong>Siksi seurasin itse putkea.</strong> Putkiverkosto näyttää samalta kaikissa piirustustyyleissä, ja hitsit ovat siellä, missä sen osat kohtaavat. Testipiirustuksissamme se löysi jokaisen hitsin ja piirustusnumeron.',
    'we.c3': '<strong>Paperilta työmaalle.</strong> Asentajat vahvistavat jokaisen hitsin Telegramissa valokuvan kanssa, ja piirustuksesta syntyy 3D-malli.',
    'we.mobile': 'Konenäkömallit eivät löytäneet hitsejä vieraista piirustuksista. Seurasin putkiverkostoa ja löysin testipiirustusten jokaisen hitsin.',
    'we.s0': 'Piirustus', 'we.s1': 'Topologia', 'we.s2': 'FLUX-kuva', 'we.s3': '3D-malli', 'we.rotate': 'Pyöritä mallia',
    'we.notes': 'Näin ratkaisin sen',
    'we.src1': 'Piirustusanalyysin lähdekoodi', 'we.src2': 'Telegram-agentin lähdekoodi',
    'we.n1t': 'Miksi tekoäly ei löytänyt hitsejä',
    'we.n1': 'Jokainen yritys piirtää putkistot omalla tavallaan, joten kielimallit, jotka onnistuivat yhdessä piirustuksessa, epäonnistuivat seuraavassa. Jopa yksinkertaisessa lähikuvassa kahdesta käyrästä GPT-5.5 ohitti yhteisen liitoksen.',
    'we.n1b': 'Putki itse on sama kaikissa tyyleissä. Piilotin tekstit ja taulukot, jäljitin putken keskilinjan OpenCV:llä ja tein siitä graafin suorista, mutkista ja liittimistä. Hitsit ovat siellä, missä osat kohtaavat. OCR lukee hitsitunnukset, kielimalli tarkistaa epäselvät kohdat ja ihminen vahvistaa sijainnin työmaalla.',
    'we.f1': 'Toisesta piirustuksesta jäljitetty putkiverkosto',
    'we.n2t': '2D-piirustuksesta 3D-malliksi',
    'we.n2': 'Kuvasta 3D-malleja tekevät mallit oppivat valokuvista, joten ohuet mustat viivat eivät kerro niille paljon: putkenpäät sulautuivat yhteen ja haarat katosivat. Lähdin liikkeelle siitä, mitä 3D-malli tarvitsee. Jäljitetty reitti kertoo FLUXille, mitkä päät ja mutkat säilytetään, FLUX piirtää varjostetun kuvan ja TripoSR rakentaa mallin, jota voi pyörittää piirustuksen vieressä. Mitat on vielä tarkistettava alkuperäisestä.',
    'we.f2': 'FLUXin varjostettu kuva', 'we.f3': 'TripoSR-malli kolmesta suunnasta',
    'we.n3t': 'Jokaiselle hitsille oma historia',
    'we.n3': 'Työmaalla asentaja lähettää Telegramissa kuvan, piirustusnumeron ja hitsitunnuksen sekä kirjaa, kuka liitoksen teki. Tarkastaja voi myöhemmin hakea piirustuksen hitsin W03 ja nähdä sen tilan, tekijän ja kuvan.',
    'we.f4': 'Hitsien sijainnit vahvistettuna kenttäagentissa',

    // Interview
    'iv.kicker': 'INSIGHT Lab · Turun AMK · päävastuullinen kehittäjä',
    'iv.lead': 'Ihmiset vastaavat puhumalla. Tekoäly huomaa puuttuvan tiedon, kysyy tarkennusta ja kirjoittaa raportin. Vein sen tutkimusdemosta tuotteeksi, jota organisaatio voi ajaa omilla palvelimillaan.',
    'iv.c1': '<strong>Tekoäly kysyy, mutta rajoissa.</strong> Henkilökunta määrittää tarkoituksen ja enintään kaksi jatkokysymystä. Rikkinäinen tekoälyvastaus korjataan, joten yksikään vastaus ei katoa.',
    'iv.c2': '<strong>Yksityiset tiedot pysyvät talossa.</strong> Täysin paikallisesti Whisperillä ja Ollamalla tai pilvitekoälyllä. Taustatyöt jatkavat kaatumisen jälkeen siitä, mihin jäivät.',
    'iv.film': 'Katso video', 'iv.notes': 'Näin se toimii',
    'iv.n0': 'Olin Turun AMK:n INSIGHT Labissa päävastuullinen kehittäjä. Tein tutkimusdemosta palvelun, jossa on henkilökunnan tunnukset, yksityiset kutsut ja raportit, joita voi verrata alkuperäisiin vastauksiin.',
    'iv.n1t': 'Kuka päättää, mitä tekoäly kysyy?',
    'iv.n1': 'Kyselyn laatija voi jokaisen kysymyksen kohdalla estää jatkokysymykset tai sallia yhden tai kaksi tarkennusta. Julkaisu lukitsee säännöt kaikille, jotka vastaavat kyseiseen versioon.',
    'iv.n2t': 'Kutsusta raporttiin',
    'iv.n2': 'Vastaaja avaa linkin tai QR-koodin ja vastaa ääneen. Henkilökunta voi tarkistaa merkityn luvun tallenteesta ja viedä raportin PDF-, Word- tai JSON-muotoon.',
    'iv.n3t': 'Haastattelut pysyvät talossa',
    'iv.n3': 'Docker-paketti ajaa Whisperiä ja Ollamaa paikallisesti. Organisaatio voi käyttää myös pilvitekoälyä tai Kubernetesia, esimerkiksi CSC Rahtia. Käyttöohjeet ovat englanniksi ja suomeksi.',
    'iv.f1': 'Henkilökunnan kyselyeditori',
    'iv.app': 'Tutustutaan projektiisi', 'iv.q2': 'Kysymys 2/2',
    'iv.q': 'Paljonko rahoitusta projekti käytti, montako ihmistä osallistui ja kauanko se kesti?',
    'iv.fu': 'Jatkokysymys', 'iv.fq': 'Entä kauanko projekti kesti?',
    'iv.done': 'Valmis haastattelu', 'iv.report': 'Projektiraportti', 'iv.tr': 'Puheen litterointi',
    'iv.r1': 'Rahoitus', 'iv.r2': 'Henkilöt', 'iv.r3': 'Kesto', 'iv.r3v': '8 kk',
    'iv.b1': 'Vastaus', 'iv.b2': 'Jatkokysymys', 'iv.b3': 'Raportti',

    // Thesis
    'th.kicker': 'Opinnäytetyö · CSC Roihu',
    'th.title': 'Osaako kärpäsen aivo <em>ohjata?</em>',
    'th.lead': 'Kytkin simuloidun auton banaanikärpäsen aivojen malliin. Kamerakuva menee sisään, ohjauskomento tulee ulos, ja seuraava kuva näyttää, minne auto meni. Tällä ajolla se selvitti kahdeksan mutkaa ennen kuin ajoi tieltä.',
    'th.notes': 'Tutkimuksen taustaa',
    'th.f1': 'Neuroneita mallissa', 'th.f2': 'Rinnakkaisia simulaattoreita / GPU', 'th.f3': 'Tallennettuja kokeita ja ajoja',
    'th.n1': 'Jokainen 160 × 120 -kamerakuva näytteistetään 817 kohdasta kärpäsen näkökentän mukaisesti. Näytteet syötetään 1 634 näkösoluun takaisinkytketyssä verkossa, joka on rakennettu kärpäsen hermoston kytkennöistä. Opittu lukukerros muuttaa 1 314 hermopiirrettä ohjauskomennoksi seuraavaa simulaattorikuvaa varten.',
    'th.n2': 'Opinnäytetyössäni Turun AMK:ssa koulutin ohjausmalleja PyTorchilla ja PPO:lla CSC:n Roihu-supertietokoneella ja ajoitin työt Slurmilla. Vertailin malleja samoilla lähtöpaikoilla: tiellä pysymistä, palautumista ja vakautta. Loppuvertailussa kumpikaan malli ei ajanut normaalia reittiä loppuun, ja liikepalaute heikensi etenemistä hieman jokaisella tieparilla.',
    'th.results': 'Katso vertailun tulokset',
    'th.n3': 'R38-ajon viimeiset sekunnit tiellä 28 yhdistävät jokaisen tallennetun Unity-kamerakuvan mallin sen hetken lukemiin. Sininen silmukka kuljettaa näytteitä kirkkaussyötteistä ja hermovasteista etumerkilliseen ohjauskomentoon. Simulaattori kirjaa myös, kun auto lähtee tieltä.',
    'th.drive': 'Opinnäytetyön sivu',
    'th.l1': '<b>1</b> Kamera <i>160 × 98 px</i>', 'th.l2': '<b>2</b> Verkkosilmä <i>817 näytettä</i>',
    'th.l3': '<b>3</b> Kärpäsen hermosto <i>176 422 neuronia</i>', 'th.l4': 'Ohjaus',
    'th.run': 'Tallennettu ajo · tie 28', 'th.replay': 'Toisto', 'th.left': 'vasen', 'th.right': 'oikea',

    // Skills
    'sk.kicker': 'Osaaminen', 'sk.title': 'Mitä <em>rakennan.</em>',
    'sk.lead': 'Neljänlaista työtä, jota olen vienyt käyttöön, ja niiden työkalut.',
    'sk.h0': 'Tekoälysovellukset', 'sk.p0': 'Kielimallit kääntämiseen ja analyysiin, työkaluja kutsuvat agentit, kuvaa ymmärtävät kielimallit, OCR ja konenäkö.',
    'sk.h1': 'Puhe ja reaaliaika', 'sk.p1': 'Virtaava puheentunnistus, käännös ja puhesynteesi sekä reaaliaikainen yhteys sovelluksen ja palvelimen välillä.',
    'sk.h2': 'Backend ja data', 'sk.p2': 'REST-rajapinnat, tietomallit, kaatumisesta toipuvat taustatyöt, käyttäjätilit ja maksut.',
    'sk.h3': 'Sovellukset ja käyttöönotto', 'sk.p3': 'Mobiili- ja verkkokäyttöliittymät, Docker-paketointi ja pilvikäyttöönotto sekä ohjeet niille, jotka järjestelmää ylläpitävät.',

    // About
    'ab.kicker': 'Minusta', 'ab.title': 'Kotona <em>Turussa.</em>',
    'ab.lead': 'Johdin omaa yritystä kymmenen vuotta. Nyt rakennan tekoälytyökaluja, joita olisin silloin itse tarvinnut.',
    'ab.story': 'Opiskelin ensin tv-ohjausta Kiinassa, johdin siellä yritystä kymmenen vuotta ja muutin Turkuun 2023 opiskelemaan ohjelmistotekniikkaa. Vapaa-ajalla kalastan ja seuraan TPS:ää kausikortilla.',
    'ab.cv': 'Koulutus ja työkokemus (englanniksi)',
    'ab.t1': '<span>2010–2014</span>Kandidaatti, radio- ja tv-ohjaus<small>Sichuanin musiikkikonservatorio</small>',
    'ab.t2': '<span>2013–2026</span>Oma yritys<small>Tukkukauppa, sitten koulun ruokala 1 300 oppilaalle</small>',
    'ab.t3': '<span>2023 – 12/2026</span>Insinööri (AMK), tieto- ja viestintätekniikka<small>Turun ammattikorkeakoulu</small>',
    'ab.t4': '<span>2026</span>Tekoälytyökaluja CoRe-ryhmässä ja INSIGHT Labissa',

    // Contact
    'co.kicker': 'Turku · Käytettävissä heti',
    'co.title': 'Jutellaan.', 'co.cv': 'CV (englanniksi)',
    'co.text': 'Onko sinulla mielessä tehtävä? Kuulisin siitä mielelläni. Suomeni on vielä perustasolla, joten voimme jutella myös englanniksi.'
  };

  // Labels that scripts write while the page runs.
  const UI = {
    'Introduction': 'Esittely', 'Weld agent': 'Hitsausagentti', 'Fly-brain thesis': 'Opinnäytetyö',
    'Skills': 'Osaaminen', 'About': 'Minusta', 'Contact': 'Yhteys',
    'Previous page': 'Edellinen sivu', 'Next page': 'Seuraava sivu', 'Previous · ': 'Edellinen · ', 'Next · ': 'Seuraava · ',
    'Replay intro': 'Toista alku', 'Replay lettering': 'Toista käsiala',
    'Pause motion': 'Pysäytä liike', 'Resume motion': 'Jatka liikettä', 'Close': 'Sulje',
    'Play': 'Toista', 'Pause': 'Tauko', 'Next view': 'Seuraava näkymä',
    'Pause inspection': 'Pysäytä tarkastus', 'Play inspection': 'Toista tarkastus',
    'On road': 'Tiellä', 'Off road': 'Tieltä ulos', 'Right': 'Oikea', 'Left': 'Vasen',
    'Follow the four straight runs between the fittings.': 'Seuraa neljää suoraa osuutta liittimien välissä.',
    'The lower return is the longest of the four runs at {n} image pixels.': 'Alempi paluuosuus on neljästä pisin: {n} kuvapikseliä.',
    'FLUX shades the traced pipe to give the 3D model depth cues.': 'FLUX varjostaa jäljitetyn putken, jotta 3D-malli saa syvyysvihjeitä.',
    'Rotate the TripoSR mesh to compare its bends with the drawing.': 'Pyöritä TripoSR-mallia ja vertaa sen mutkia piirustukseen.',
    '“We had about 40,000 euros and 12 people.”': '”Meillä oli noin 40 000 euroa ja 12 henkeä.”',
    '“Eight months.”': '”Kahdeksan kuukautta.”',
    'Pipe drawing': 'Putkipiirustus', 'Welds to review': 'Tarkistettavat hitsit', 'Weld locations': 'Hitsien sijainnit',
    'Spoken Finnish': 'Puhuttu suomi', 'Chinese translation': 'Käännös kiinaksi',
    'Interview response': 'Haastatteluvastaus', 'Saved report': 'Tallennettu raportti',
    'Flutter build': 'Flutter-käännös', 'Android app': 'Android-sovellus'
  };
  const META = {
    en: {title: document.title, description: document.querySelector('meta[name="description"]')?.content || ''},
    fi: {title: 'Wei Yechuan – tekoälysovelluksia alusta loppuun',
         description: 'Wei Yechuan (Wille), ohjelmistokehittäjä Turusta. Silto-tulkkaussovellus suomen ja kiinan välille App Storessa, tekniset piirustukset lukeva tekoäly ja puhehaastattelualusta.'}
  };

  const root = document.documentElement;
  let lang = 'en';
  try {
    const asked = new URLSearchParams(location.search).get('lang');
    lang = asked === 'fi' || asked === 'en' ? asked : (localStorage.getItem('portfolio-lang') || 'en');
  } catch { /* Optional storage. */ }
  if (lang !== 'fi') lang = 'en';
  window.T = text => (lang === 'fi' && UI[text]) || text;
  window.portfolioLang = () => lang;

  const english = new Map();
  const tagged = [...document.querySelectorAll('[data-i18n]')];
  tagged.forEach(el => english.set(el, el.innerHTML));
  const buttons = [...document.querySelectorAll('.lang-switch [data-lang]')];

  function apply(next, announce) {
    lang = next;
    root.lang = lang;
    tagged.forEach(el => {
      const value = lang === 'fi' ? FI[el.dataset.i18n] : english.get(el);
      if (value !== undefined && el.innerHTML !== value) el.innerHTML = value;
    });
    document.querySelectorAll('.deck-scene[data-title]').forEach(scene => {
      scene.dataset.titleEn ??= scene.dataset.title;
      scene.dataset.title = window.T(scene.dataset.titleEn);
    });
    document.querySelectorAll('.page-rail a').forEach(a => {
      a.dataset.labelEn ??= a.getAttribute('aria-label');
      const label = window.T(a.dataset.labelEn);
      a.setAttribute('aria-label', label); a.title = label;
    });
    document.title = META[lang].title;
    const description = document.querySelector('meta[name="description"]');
    if (description) description.content = META[lang].description;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    if (announce) document.dispatchEvent(new CustomEvent('portfolio:lang', {detail: {lang}}));
  }
  buttons.forEach(b => b.addEventListener('click', () => {
    if (b.dataset.lang === lang) return;
    try { localStorage.setItem('portfolio-lang', b.dataset.lang); } catch { /* Optional storage. */ }
    const url = new URL(location.href);
    url.searchParams.set('lang', b.dataset.lang);
    history.replaceState(history.state, '', url);
    apply(b.dataset.lang, true);
  }));
  apply(lang, false);
})();
