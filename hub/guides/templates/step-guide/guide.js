/* The guide: everything a writer changes for a new feature. Text in every language, and the steps. */
window.GUIDE = {
  slug: 'new-market',
  updated: '2026-12-16',
  /* The languages of this text. If the app does not have one, its screens show in English: then keep button names in English here too. */
  langs: { en: 'English', lv: 'Latviešu' },
  title: { en: 'Open a new market', lv: 'Atveriet jaunu tirgu' },
  lede: {
    en: 'Sell in another country from your store, in its own language and at its own prices.',
    lv: 'Pārdodiet citā valstī no sava veikala, tās valodā un ar savām cenām.',
  },
  before: {
    title: { en: 'Before you start', lv: 'Pirms sākat' },
    items: {
      en: ['Your store is connected to Feedwrk.', 'Your store ships to the countries you want to add.', 'You know which language and currency you want to sell in.'],
      lv: ['Jūsu veikals ir savienots ar Feedwrk.', 'Jūsu veikals piegādā uz valstīm, kuras vēlaties pievienot.', 'Jūs zināt, kurā valodā un valūtā vēlaties pārdot.'],
    },
  },
  /* The clicks of each step are in flow.py. */
  steps: [
    {
      title: { en: 'Start a new market', lv: 'Sāciet jaunu tirgu' },
      body: {
        en: 'Open <b>Localise</b> and click <b>New market</b>. The list shows the markets your store already has.',
        lv: 'Atveriet sadaļu <b>Lokalizācija</b> un noklikšķiniet uz <b>Jauns tirgus</b>. Sarakstā redzami tirgi, kas jūsu veikalam jau ir.',
      },
    },
    {
      title: { en: 'Name it and add countries', lv: 'Nosauciet to un pievienojiet valstis' },
      body: {
        en: 'Type a name, then search for each country and click <b>Add</b>.',
        lv: 'Ierakstiet nosaukumu, tad sameklējiet katru valsti un noklikšķiniet uz <b>Pievienot</b>.',
      },
      tip: { en: 'A country can only belong to one market.', lv: 'Valsts var piederēt tikai vienam tirgum.' },
    },
    {
      title: { en: 'Choose the language', lv: 'Izvēlieties valodu' },
      body: {
        en: 'Feedwrk suggests a main language from the first country you added. You can add more languages for shoppers to pick from.',
        lv: 'Feedwrk iesaka pamatvalodu pēc pirmās pievienotās valsts. Varat pievienot arī citas valodas, ko pircēji var izvēlēties.',
      },
      tip: {
        en: 'Language not live in your store yet? You can still create the market. This step then lists what to do afterwards.',
        lv: 'Valoda vēl nav tiešsaistē jūsu veikalā? Tirgu tik un tā varat izveidot. Šajā solī tad redzēsiet, kas jādara pēc tam.',
      },
    },
    {
      title: { en: 'Set the prices', lv: 'Iestatiet cenas' },
      body: {
        en: 'The currency follows the first country. Keep your store prices, or raise or lower them by a percentage.',
        lv: 'Valūta tiek izvēlēta pēc pirmās valsts. Paturiet veikala cenas vai palieliniet vai samaziniet tās par procentu.',
      },
      tip: { en: 'Rounding depends on your store\'s payment setup.', lv: 'Noapaļošana ir atkarīga no jūsu veikala maksājumu iestatījumiem.' },
    },
    {
      title: { en: 'Choose what to sell', lv: 'Izvēlieties, ko pārdot' },
      body: {
        en: 'Every catalogue is ticked from the start. Untick the ones you do not want to sell in this market.',
        lv: 'Sākumā ir atzīmēti visi katalogi. Noņemiet atzīmi tiem, kurus šajā tirgū nevēlaties pārdot.',
      },
    },
    {
      title: { en: 'Add Google and Meta', lv: 'Pievienojiet Google un Meta' },
      body: {
        en: 'Tick the channels that should get this market, then click <b>Create market</b>. You can also leave them out.',
        lv: 'Atzīmējiet kanālus, kuriem jāsaņem šis tirgus, un noklikšķiniet uz <b>Izveidot tirgu</b>. Varat tos arī neatzīmēt.',
      },
      tip: { en: 'Nothing is sent yet. Feeds start after you go live, once their product text is ready in the market\'s language.', lv: 'Vēl nekas netiek nosūtīts. Plūsmas sāk darboties, kad tirgus ir tiešsaistē un produktu teksts ir gatavs tā valodā.' },
    },
    {
      title: { en: 'Check it and go live', lv: 'Pārbaudiet un palaidiet tiešsaistē' },
      body: {
        en: 'Your market starts as a draft. When every check passes, click <b>Go live</b> and confirm.',
        lv: 'Jūsu tirgus sākumā ir melnraksts. Kad visas pārbaudes izdodas, noklikšķiniet uz <b>Palaist tiešsaistē</b> un apstipriniet.',
      },
      tip: { en: 'Going live changes your store at once.', lv: 'Pēc palaišanas izmaiņas jūsu veikalā notiek uzreiz.' },
    },
  ],
  after: {
    title: { en: 'After you go live', lv: 'Pēc palaišanas tiešsaistē' },
    body: {
      en: 'You can change the market\'s countries, language, prices and products at any time under its <b>Settings</b>.',
      lv: 'Tirgus valstis, valodu, cenas un produktus varat jebkurā laikā mainīt tā sadaļā <b>Iestatījumi</b>.',
    },
  },
};
