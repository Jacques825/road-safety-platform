/**
 * Kinyarwanda interface text.
 *
 * DRAFT: NOT YET REVIEWED BY A FLUENT KINYARWANDA SPEAKER.
 * This draft was written without a native reviewer and will contain mistakes
 * and unnatural wording. It must be reviewed and corrected before public
 * launch (see documentation/06-translation-review.md).
 *
 * The staff-only management area (manage.f, manage.c, most manage.* texts)
 * is intentionally left to fall back to English until the learner-facing
 * text has been reviewed. Missing keys always fall back to English.
 */
const rw = {
  common: {
    back_home: 'Subira ahabanza', breadcrumb: 'Inzira', cancel: 'Hagarika', close: 'Funga', confirm: 'Emeza',
    continue: 'Komeza', delete: 'Siba', done: 'Byarangiye', language: 'Ururimi', loading: 'Biratunganywa…',
    next: 'Ibikurikira', no: 'Oya', previous: 'Ibibanza', retry: 'Ongera ugerageze', save: 'Bika',
    skip_to_content: 'Jya ku bikubiyemo', yes: 'Yego',
  },

  nav: {
    about: 'Abo turi bo', account: 'Konti', exams: 'Ibizamini by’igerageza', home: 'Ahabanza', learn: 'Amasomo', main: 'Ibikubiyemo by’ingenzi',
    manage: 'Gucunga ibikubiyemo', menu: 'Menu', my_learning: 'Amasomo yanjye', practice: 'Imyitozo', pricing: 'Ibiciro',
    profile: 'Umwirondoro', progress: 'Aho ngeze', signed_in_as: 'Winjiye nka', signs: 'Ibimenyetso byo mu muhanda', subscription: 'Ifatabuguzi',
  },

  footer: {
    tagline: 'Iga umutekano wo mu muhanda mu Kinyarwanda, Icyongereza n’Igifaransa.',
    disclaimer: 'Uru rubuga ni igikoresho cyigenga cyo kwiga. Ntirucungwa na Polisi y’u Rwanda cyangwa urundi rwego rwa Leta, kandi ntirufitanye isano na byo. Buri gihe reba inkomoko zemewe ku mategeko y’umuhanda n’amabwiriza y’impushya zo gutwara.',
    learn: 'Kwiga', lessons_practice: 'Amasomo n’imyitozo', platform: 'Urubuga', privacy: 'Politiki y’ibanga',
    terms: 'Amabwiriza yo gukoresha', rights: 'Uburenganzira bwose burabitswe.',
  },

  landing: {
    hero: {
      badge: 'Kinyarwanda · English · Français',
      title: 'Menya umuhanda. Ugere iyo ujya amahoro.',
      subtitle: 'Amasomo magufi, ibimenyetso byo mu muhanda n’ibibazo by’imyitozo bigufasha kwitegura ikizamini cy’amategeko y’umuhanda no gutwara witonze buri munsi.',
      cta_primary: 'Tangira kwiga ku buntu', cta_secondary: 'Reba ibimenyetso',
      note: 'Konti ni ubuntu. Nta makuru yo kwishyura asabwa.',
    },
    illustration: {
      prompt: 'Ikibazo cy’imyitozo', question: 'Ukwiye gukora iki iyo umunyamaguru ategereje ku nzira y’abanyamaguru?',
      a: 'Kuvuza ihoni ugakomeza', b: 'Kugabanya umuvuduko witeguye guhagarara', c: 'Kongera umuvuduko ngo umubanze',
    },
    modules: {
      eyebrow: 'Ibyo uziga', title: 'Byose ahantu hamwe',
      intro: 'Iga ku muvuduko wawe, kuri telefone cyangwa mudasobwa.',
      signs: { title: 'Ibimenyetso byo mu muhanda', text: 'Reba ibimenyetso hakurikijwe ibyiciro, umenye icyo buri kimwe kigusaba.' },
      rules: { title: 'Amasomo', text: 'Amasomo magufi ku gutwara witonze, gusangira umuhanda no kwitegura ikizamini.' },
      practice: { title: 'Imyitozo', text: 'Subiza ibibazo hakurikijwe insanganyamatsiko, uhite ubona ibisobanuro.' },
      exams: { title: 'Ibizamini by’igerageza', text: 'Ibizamini bifite igihe bikwereka aho witeguye n’aho ukwiye gukomeza kwiga.' },
    },
    benefits: {
      eyebrow: 'Impamvu wakwigira hano', title: 'Byateguriwe abatwara ibinyabiziga mu Rwanda',
      lives: { title: 'Imihanda itekanye kuri bose', text: 'Imico myiza irinda wowe, abo utwaye, abanyamaguru n’abamotari.' },
      confidence: { title: 'Kwigirira icyizere mbere y’ikizamini', text: 'Itoze kugeza ibibazo bikumenyereye, hanyuma ugerageze ikizamini cy’igerageza.' },
      language: { title: 'Ururimi rwawe', text: 'Hindura hagati y’Ikinyarwanda, Icyongereza n’Igifaransa igihe icyo ari cyo cyose.' },
      phone: { title: 'Byakorewe telefone', text: 'Paji zoroheje kandi zikora neza kuri interineti ya telefone.' },
    },
    how: {
      eyebrow: 'Uko bikora', title: 'Intambwe eshatu zo gutangira',
      step1: { title: 'Fungura konti ku buntu', text: 'Tubwire niba urimo kwiga gutwara cyangwa usanzwe ufite uruhushya.' },
      step2: { title: 'Iga kandi witoze', text: 'Soma isomo rigufi, wige ibimenyetso, hanyuma wigerageze.' },
      step3: { title: 'Kurikirana aho ugeze', text: 'Reba insanganyamatsiko uzi neza n’izikeneye imyitozo.' },
    },
    plans: {
      eyebrow: 'Amahitamo', title: 'Tangira ku buntu, uzamuke igihe witeguye',
      intro: 'Ihitamo ry’ubuntu ririmo amasomo, isomero ry’ibimenyetso n’imyitozo ya buri munsi.',
    },
    faq: {
      eyebrow: 'Ibibazo', title: 'Ibibazo bikunze kubazwa',
      official: {
        q: 'Iki ni ikizamini cyemewe cyo gutwara?',
        a: 'Oya. Uru ni urubuga rwigenga rwo kwiga. Ibizamini byacu by’igerageza ni imyitozo gusa, ntibisimbura ikizamini cyemewe. Baza ibisabwa byemewe ku rwego rubishinzwe.',
      },
      languages: { q: 'Ni izihe ndimi nshobora gukoresha?', a: 'Ikinyarwanda, Icyongereza n’Igifaransa. Bimwe mu bikubiyemo bishobora kubanza kuboneka mu rurimi rumwe mu gihe ubusemuzi burimo gusuzumwa; tubikumenyesha iyo bibaye.' },
      free: { q: 'Ni iki cy’ubuntu?', a: 'Gufungura konti, amasomo yatangajwe, isomero ry’ibimenyetso n’umubare muto w’imyitozo buri munsi.' },
      licensed: { q: 'Nsanzwe mfite uruhushya. Ibi bingirira akamaro?', a: 'Yego. Ushobora kwibutsa ibimenyetso n’imico myiza yo gutwara, ukigerageza ukoresheje ibibazo by’imyitozo.' },
      law: {
        q: 'Ibikubiyemo bishingiye ku itegeko ririho?',
        a: 'Ibikubiyemo bivuga ibisabwa n’amategeko bitangazwa gusa nyuma y’uko umuntu ubifitiye ubushobozi abigenzuye ku nyandiko yemewe, kandi byerekana inkomoko yabyo. Inama z’umutekano zitandukanywa n’ibisabwa n’amategeko.',
      },
      phone: { q: 'Nkeneye mudasobwa?', a: 'Oya. Urubuga rukora muri mushakisha ya telefone igezweho iyo ari yo yose.' },
    },
    cta: { title: 'Witeguye gutangira?', text: 'Fungura konti yawe y’ubuntu, wige isomo rya mbere uyu munsi.' },
  },

  plans: {
    days: 'Iminsi {days}',
    free: {
      name: 'Ubuntu', text: 'Ibyo ukeneye byose kugira ngo utangire kwiga.', cta: 'Fungura konti y’ubuntu',
      features: 'Amasomo yatangajwe|Isomero ry’ibimenyetso|Imyitozo (kugeza ku bibazo 10)|Imyitozo 5 ku munsi|Aho ugeze by’ibanze',
    },
    premium: {
      name: 'Premium', text: 'Imyitozo myinshi n’isesengura rirambuye ry’aho ugeze.', cta: 'Reba Premium',
      features: 'Ibiri mu buntu byose|Amasomo n’imyitozo bya Premium|Ibizamini by’igerageza bifite igihe|Imyitozo itagira umupaka|Aho ugeze hakurikijwe insanganyamatsiko',
      price_soon: 'Igiciro kizagaragazwa igihe kwishyura kuri interineti bizaba bihari',
    },
  },

  auth: {
    accept_prefix: 'Nemeye', accept_required: 'Banza wemere amabwiriza yo gukoresha kugira ngo ukomeze.',
    back_to_login: 'Subira ku kwinjira', check_email: 'Reba imeri yawe',
    create_account: 'Fungura konti', email: 'Imeri', first_name: 'Izina', last_name: 'Irindi zina',
    forgot: 'Wibagiwe ijambo ry’ibanga?', forgot_title: 'Hindura ijambo ry’ibanga', forgot_subtitle: 'Andika imeri yawe tukoherereze umurongo wo guhitamo ijambo ry’ibanga rishya.',
    have_account: 'Usanzwe ufite konti?', no_account: 'Uri mushya hano?', language: 'Ururimi uhitamo',
    login_title: 'Murakaza neza', login_subtitle: 'Injira ukomeze kwiga.',
    register_title: 'Fungura konti y’ubuntu', register_subtitle: 'Bifata munsi y’umunota umwe.',
    new_password: 'Ijambo ry’ibanga rishya', password: 'Ijambo ry’ibanga', password_hint: 'Nibura inyuguti 8. Irinde amagambo y’ibanga asanzwe.',
    reset_title: 'Hitamo ijambo ry’ibanga rishya', reset_done: 'Ijambo ry’ibanga ryahinduwe. Ubu ushobora kwinjira.',
    reset_sent: 'Niba hari konti ifite iyo meri, umurongo wo guhindura uri mu nzira. Uzarangira nyuma y’iminsi mike.',
    save_password: 'Bika ijambo ry’ibanga', send_link: 'Ohereza umurongo', sign_in: 'Injira', sign_out: 'Sohoka',
    start_free: 'Tangira ku buntu',
    track_question: 'Ni iki kigusobanura?',
    track_beginner: 'Ndimo kwiga gutwara', track_beginner_text: 'Ndimo kwitegura ikizamini cy’amategeko y’umuhanda.',
    track_licensed: 'Mfite uruhushya', track_licensed_text: 'Ndimo kwibutsa ibimenyetso no gutwara witonze.',
    verify_title: 'Kwemeza imeri', verify_ok: 'Imeri yawe yemejwe. Murakoze!',
    verify_failed: 'Uyu murongo ntukora cyangwa warangiye. Injira usabe undi uhereye ku rubuga rwawe.',
  },

  errors: {
    title: 'Habaye ikibazo', generic: 'Habaye ikibazo. Ongera ugerageze.',
    network: 'Ntidushobora kugera kuri seriveri. Reba interineti yawe wongere ugerageze.',
    forbidden: 'Ntufite uburenganzira bwo gukora ibi.', not_found: 'Ntitwabonye ibyo washakaga.',
    server: 'Seriveri yagize ikibazo. Ongera ugerageze mu kanya.',
    page_missing_title: 'Paji ntiyabonetse', page_missing_text: 'Paji wafunguye ntibaho cyangwa yimuwe.',
    invalid_credentials: 'Imeri cyangwa ijambo ry’ibanga si byo.',
    invalid_link: 'Uyu murongo ntukora cyangwa warangiye.',
    premium_required: 'Ibi biri muri Premium.',
    daily_limit: 'Wageze ku mubare w’imyitozo y’ubuntu y’uyu munsi. Garuka ejo, cyangwa ujye kuri Premium.',
    not_enough_questions: 'Nta bibazo bihagije byatangajwe kuri aya mahitamo. Gerageza indi nsanganyamatsiko cyangwa urundi rwego.',
    attempt_closed: 'Iri gerageza ryamaze gutangwa cyangwa igihe cyarangiye.',
    payments_unavailable: 'Kwishyura kuri interineti ntibiraboneka. Twandikire kugira ngo ujye kuri Premium.',
    in_use: 'Iki kintu gikoreshwa ahandi ntigishobora gusibwa. Kireke kugaragara aho kugisiba.',
    throttled: 'Wagerageje inshuro nyinshi. Tegereza umunota umwe wongere ugerageze.',
  },

  content: {
    kind: { legal: 'Ibisabwa n’amategeko', advice: 'Inama y’umutekano', practice: 'Imyitozo' },
    fallback: 'Ibi ntibiraboneka mu {wanted}, bityo byerekanywe mu {shown}.',
    unreviewed: 'Umushinga utarasuzumwa. Ntukawishingikirizeho nk’inama y’amategeko.',
    not_verified: 'Inkomoko ntiragenzurwa',
    sources: 'Inkomoko', open_source: 'Fungura inkomoko yemewe',
    published: 'Byatangajwe {date}', verified: 'Byagenzuwe ku nkomoko ku wa {date}',
  },

  dashboard: {
    morning: 'Mwaramutse, {name}', afternoon: 'Mwiriwe, {name}', evening: 'Mwiriwe, {name}', greeting: 'Muraho, {name}',
    sub_beginner: 'Komeza. Buri somo rikwegereza ikizamini.',
    sub_licensed: 'Iminota mike y’imyitozo ituma ubumenyi bwawe buhora ari bushya.',
    welcome_toast: 'Murakaza neza! Konti yawe iteguye.',
    verify_title: 'Emeza imeri yawe', verify_text: 'Twohereje umurongo wo kwemeza kuri {email}.',
    verify_resend: 'Ongera wohereze umurongo', verify_sent: 'Umurongo mushya woherejwe.',
    continue: 'Komeza', continue_where: 'Komeza aho wari ugeze', next_up: 'Ibikurikira', start: 'Tangira',
    course_progress: 'Aho ugeze mu isomo', done: 'Byarangiye',
    stat_lessons: 'Amasomo', stat_practice: 'Imyitozo', stat_exam: 'Ikizamini cy’igerageza giheruka',
    lessons_done: '{done} kuri {total} byarangiye', in_progress_n: '{n} biracyakomeje', quizzes_n: 'Imyitozo {n} wakoze',
    last_exam: 'Cyakozwe {date}', no_exam: 'Nta kizamini cy’igerageza urakora',
    recommended: 'Ibyo tukugira inama', no_recommendations: 'Nta nama ziraboneka. Rangiza isomo cyangwa imyitozo.',
    weak_topics: 'Insanganyamatsiko zo kwitoza', no_weak_topics: 'Nta ntege nke ziraboneka.', practise_topic: 'Itoze',
    recent_activity: 'Ibikorwa biheruka', no_activity: 'Nta kintu kiraba. Ibikorwa byawe bizagaragara hano.',
    activity_lesson: 'Warangije “{title}”', activity_quiz: 'Imyitozo: {percent}%', activity_exam: 'Ikizamini cy’igerageza: {percent}%',
    no_lessons_title: 'Nta masomo araboneka', no_lessons_text: 'Amasomo azagaragara hano akimara gutangazwa.',
    all_done_title: 'Warangije amasomo yose', all_done_text: 'Ni byiza cyane! Komeza kwitoza.',
    free_text: 'Ukoresha ihitamo ry’ubuntu.', premium_until: 'Premium kugeza {date}', premium_staff: 'Premium (abakozi)',
  },

  learn: {
    title: 'Amasomo', subtitle: 'Amasomo magufi ushobora kurangiza mu minota mike.',
    empty_title: 'Nta masomo araboneka', empty_text: 'Amasomo azagaragara hano igihe azaba yatangajwe.',
    no_lessons: 'Iri somo nta byigwa byatangajwe rirabona.',
    lessons_count: 'Amasomo {done}/{total}', minutes: 'Iminota {n}', lesson_n: 'Isomo rya {n}', lesson_of: 'Isomo rya {n} kuri {total}',
  },

  lesson: {
    back_to_course: 'Subira ku isomo', objectives: 'Muri iri somo', remember: 'Ibyo kwibuka',
    video: 'Videwo', play_video: 'Fungura videwo', video_data_note: 'Kureba videwo bikoresha interineti ya telefone.',
    complete: 'Emeza ko warangije', complete_next: 'Rangiza ukomeze', completed: 'Byarangiye',
    completed_toast: 'Isomo rirangiye', next: 'Isomo rikurikira', previous: 'Isomo ribanza',
    practice_title: 'Igerageze', practice_text: 'Ibibazo {n} by’imyitozo bifitanye isano n’iyi nsanganyamatsiko.', practice_cta: 'Itoze kuri iyi nsanganyamatsiko',
  },

  signs: {
    title: 'Ibimenyetso byo mu muhanda', subtitle: 'Menya icyo buri kimenyetso gisobanura n’icyo kigusaba gukora.',
    all: 'Byose', categories: 'Ibyiciro', search: 'Shakisha ibimenyetso',
    meaning: 'Igisobanuro', what_to_do: 'Icyo gukora',
    no_results: 'Nta bimenyetso byabonetse', no_results_text: 'Gerageza irindi jambo cyangwa ikindi cyiciro.',
    empty_title: 'Nta bimenyetso biratangazwa',
    empty_text: 'Ibimenyetso bizagaragara hano nyuma yo kugenzurwa ku nkomoko yemewe.',
  },

  practice: {
    title: 'Imyitozo', subtitle: 'Subiza ibibazo, wige ku bisobanuro bitangwa nyuma ya buri kibazo.',
    ready_made: 'Imyitozo yateguwe', custom_title: 'Tegura imyitozo yawe', mixed: 'Insanganyamatsiko zivanze',
    topic: 'Insanganyamatsiko', all_topics: 'Insanganyamatsiko zose', difficulty: 'Urwego', any_difficulty: 'Urwego urwo ari rwo rwose',
    easy: 'Byoroshye', medium: 'Biringaniye', hard: 'Bikomeye', count: 'Umubare w’ibibazo',
    start: 'Tangira imyitozo', start_short: 'Tangira', resume: 'Komeza',
    questions_n: 'Ibibazo {n}', best: 'Amanota meza: {percent}%',
    free_limit: 'Ubuntu: kugeza ku bibazo {n} kuri buri myitozo.',
    feedback_note: 'Ubona igisubizo cy’ukuri n’ibisobanuro nyuma ya buri kibazo.',
    none: 'Nta myitozo iraboneka.', history: 'Amagerageza aheruka',
  },

  exams: {
    title: 'Ibizamini by’igerageza', subtitle: 'Ibizamini bifite igihe bigufasha kumenya uko witeguye.',
    not_official: 'Ibizamini by’igerageza ni imyitozo gusa. Si ikizamini cyemewe cyo gutwara, kandi amanota agamijwe yashyizweho n’uru rubuga, si itegeko.',
    none_title: 'Nta bizamini by’igerageza biraboneka', none_text: 'Ibizamini bizagaragara hano bimaze gutangazwa.',
    questions: 'Ibibazo', time: 'Igihe', target: 'Amanota agamijwe', minutes: 'Iminota {n}',
    open: 'Reba', start: 'Tangira ikizamini', before_you_start: 'Mbere yo gutangira',
    rule_questions: 'Uzasubiza ibibazo {n}.', rule_time: 'Ufite iminota {n}. Igihe gikomeza kubarwa niyo wava kuri paji.',
    rule_navigate: 'Ushobora kujya hagati y’ibibazo no gushyira ikimenyetso ku byo ushaka kugarukaho.',
    rule_review: 'Ibisubizo by’ukuri bigaragara nyuma yo gutanga.', rule_target: 'Intego y’imyitozo: {n}%.',
  },

  runner: {
    question_of: 'Ikibazo cya {n} kuri {total}', answered_n: '{n} kuri {total} byasubijwe', progress: 'Aho ugeze',
    correct: 'Ni byo', incorrect: 'Si byo neza', checking: 'Birimo kugenzurwa…', answers: 'Ibisubizo byo guhitamo',
    flag: 'Shyiraho ikimenyetso', flagged: 'Gifite ikimenyetso', next: 'Ikibazo gikurikira', submit: 'Tanga', see_results: 'Reba amanota',
    navigator: 'Ibibazo', go_to: 'Jya ku kibazo cya {n}',
    legend_answered: 'Cyasubijwe', legend_flagged: 'Gifite ikimenyetso', legend_open: 'Kitarasubizwa',
    time_left: 'Igihe gisigaye', minutes_left: 'Iminota {n} isigaye',
    confirm_title: 'Utanga ibisubizo byawe?', confirm_all: 'Wasubije ibibazo byose.',
    confirm_unanswered: 'Ufite ibibazo {n} bitarasubizwa. Bizabarwa nk’ibitari byo.',
    not_saved: 'Igisubizo cyawe giheruka nticyabitswe. Reba interineti wongere ugerageze.',
    leave: 'Sohoka',
  },

  result: {
    title_done: 'Imyitozo irangiye', title_reached: 'Wagezeho intego', title_not_reached: 'Komeza kwitoza',
    target: 'Intego: {n}%', reached: 'Intego yagezweho', not_reached: 'Intego ntiyagezweho',
    expired: 'Igihe cyarangiye. Ibibazo bitasubijwe byabazwe nk’ibitari byo.',
    by_topic: 'Amanota hakurikijwe insanganyamatsiko', review: 'Subiramo ibisubizo byawe',
    your_answer: 'Igisubizo cyawe', correct_answer: 'Igisubizo cy’ukuri', no_answer: 'Nta gisubizo',
    try_again: 'Ongera ugerageze',
  },

  progress: {
    title: 'Aho ngeze', subtitle: 'Reba ibyo wize n’ibyo ukwiye kwitoza ubutaha.',
    lessons: 'Amasomo', by_topic: 'Hakurikijwe insanganyamatsiko', trend: 'Amanota aheruka', trend_label: 'Uko amanota y’amagerageza aheruka ahinduka',
    legend_practice: 'Imyitozo', legend_exam: 'Ikizamini cy’igerageza', no_scores: 'Kora imyitozo urebe amanota yawe hano.',
    exams_n: 'Ibizamini by’igerageza {n}', analytics_locked: 'Isesengura rirambuye hakurikijwe insanganyamatsiko riri muri Premium.',
  },

  premium: {
    locked_title: 'Ibikubiyemo bya Premium', locked_short: 'Premium',
    locked_body: 'Ibi biri muri Premium. Ihitamo ry’ubuntu riracyarimo amasomo, ibimenyetso n’imyitozo ya buri munsi.',
    see_plans: 'Reba amahitamo',
  },

  profile: {
    title: 'Umwirondoro', details: 'Amakuru yawe', saved: 'Umwirondoro wabitswe',
    email_verified: 'Imeri yemejwe', email_unverified: 'Imeri ntiremezwa',
    change_password: 'Hindura ijambo ry’ibanga', current_password: 'Ijambo ry’ibanga risanzwe',
    update_password: 'Vugurura ijambo ry’ibanga', password_changed: 'Ijambo ry’ibanga ryahinduwe',
  },

  subscription: {
    title: 'Ifatabuguzi', current: 'Ihitamo ufite', active: 'Rirakora', upgrade: 'Jya kuri Premium',
    payments: 'Amateka y’ubwishyu', no_payments: 'Nta bwishyu buraba.',
    status: {
      active: 'Rirakora', pending: 'Ritegerejwe', expired: 'Ryarangiye', cancelled: 'Ryahagaritswe',
      initiated: 'Byatangiye', succeeded: 'Byishyuwe', failed: 'Byanze', refunded: 'Byasubijwe',
    },
  },

  about: {
    title: 'Ibyerekeye uru rubuga',
    body: 'Uru rubuga rufasha abantu bo mu Rwanda kwiga umutekano wo mu muhanda mu rurimi rwabo, kwitegura ikizamini cy’amategeko y’umuhanda, no gukomeza imico myiza nyuma yo kubona uruhushya.|Dutandukanya ubwoko butatu bw’ibikubiyemo: ibisabwa n’amategeko, bigomba kugaragaza inkomoko yemewe yagenzuwe n’umuntu ubifitiye ubushobozi; inama z’umutekano, ari imikorere myiza ariko atari itegeko; n’ibikoresho by’imyitozo.|Turi umushinga wigenga. Ntidutanga impushya, ntidukoresha ibizamini kandi ntituvugira urwego urwo ari rwo rwose.',
    disclaimer_title: 'Icyitonderwa',
  },

  legal_pages: {
    draft_notice: 'Umushinga: iyi paji ntiragenzurwa n’umunyamategeko kandi si iya nyuma.',
  },

  manage: {
    nav: {
      label: 'Imicungire', content: 'Ibikubiyemo', administration: 'Ubuyobozi', back: 'Subira ku kwiga',
      overview: 'Incamake', courses: 'Amasomo', lessons: 'Ibyigwa', topics: 'Insanganyamatsiko', signs: 'Ibimenyetso',
      questions: 'Ibibazo', assessments: 'Imyitozo n’ibizamini', legal: 'Inkomoko z’amategeko', reports: 'Raporo',
      users: 'Abakoresha', plans: 'Amahitamo', subscriptions: 'Amafatabuguzi', payments: 'Ubwishyu', audit: 'Igitabo cy’impinduka',
    },
    roles: { learner: 'Umunyeshuri', instructor: 'Umwarimu', admin: 'Umuyobozi' },
    review: { draft: 'Umushinga', in_review: 'Birasuzumwa', approved: 'Byemejwe' },
    legal_status: { unverified: 'Ntibiragenzurwa', in_force: 'Rirakurikizwa', amended: 'Ryavuguruwe', repealed: 'Ryavanweho' },
  },
}

export default rw
