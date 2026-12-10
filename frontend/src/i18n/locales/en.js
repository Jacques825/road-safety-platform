/**
 * English interface text. This is the reference dictionary: any key missing
 * from rw.js or fr.js falls back to the text here.
 *
 * Rules for this file:
 *  - Interface text only. Lessons, signs and questions live in the database.
 *  - Never state a legal rule, fine, speed limit or exam requirement here.
 *  - Values separated by "|" are split into list items or paragraphs.
 */
const en = {
  common: {
    back_home: 'Back to home', breadcrumb: 'Breadcrumb', cancel: 'Cancel', close: 'Close', confirm: 'Confirm',
    continue: 'Continue', delete: 'Delete', done: 'Done', language: 'Language', loading: 'Loading…',
    next: 'Next', no: 'No', previous: 'Previous', retry: 'Try again', save: 'Save',
    skip_to_content: 'Skip to content', yes: 'Yes',
  },

  nav: {
    about: 'About', account: 'Account', exams: 'Mock exams', home: 'Home', learn: 'Lessons', main: 'Main navigation',
    manage: 'Manage content', menu: 'Menu', my_learning: 'My learning', practice: 'Practice', pricing: 'Pricing',
    profile: 'Profile', progress: 'Progress', signed_in_as: 'Signed in as', signs: 'Road signs', subscription: 'Subscription',
  },

  footer: {
    tagline: 'Learn road safety in Kinyarwanda, English and French.',
    disclaimer: 'This platform is an independent learning tool. It is not run by, or affiliated with, the Rwanda National Police or any government body. Always check official sources for current traffic law and licensing rules.',
    learn: 'Learn', lessons_practice: 'Lessons and practice', platform: 'Platform', privacy: 'Privacy policy',
    terms: 'Terms of use', rights: 'All rights reserved.',
  },

  landing: {
    hero: {
      badge: 'Kinyarwanda · English · Français',
      title: 'Learn the road. Arrive safely.',
      subtitle: 'Short lessons, road signs and practice questions that help you prepare for your driving theory test and drive more safely every day.',
      cta_primary: 'Start learning for free', cta_secondary: 'Browse road signs',
      note: 'Free account. No payment details needed.',
    },
    illustration: {
      prompt: 'Practice question', question: 'What should you do when a pedestrian is waiting at a zebra crossing?',
      a: 'Sound the horn and continue', b: 'Slow down and be ready to stop', c: 'Speed up to pass first',
    },
    modules: {
      eyebrow: 'What you can learn', title: 'Everything in one place',
      intro: 'Learn at your own pace, on your phone or computer.',
      signs: { title: 'Road signs', text: 'Browse signs by category and learn what each one asks you to do.' },
      rules: { title: 'Lessons', text: 'Short lessons on safe driving, sharing the road and preparing for your test.' },
      practice: { title: 'Practice quizzes', text: 'Answer questions by topic and see the explanation straight away.' },
      exams: { title: 'Mock exams', text: 'Timed practice tests that show where you are ready and where to keep learning.' },
    },
    benefits: {
      eyebrow: 'Why learn here', title: 'Built for drivers in Rwanda',
      lives: { title: 'Safer roads for everyone', text: 'Good habits protect you, your passengers, pedestrians and motorcyclists.' },
      confidence: { title: 'Confidence before the test', text: 'Practise until the questions feel familiar, then try a timed mock exam.' },
      language: { title: 'Your language', text: 'Switch between Kinyarwanda, English and French at any time.' },
      phone: { title: 'Made for your phone', text: 'Pages are light and work well on mobile data.' },
    },
    how: {
      eyebrow: 'How it works', title: 'Three steps to get started',
      step1: { title: 'Create a free account', text: 'Tell us whether you are learning to drive or already have a licence.' },
      step2: { title: 'Learn and practise', text: 'Read a short lesson, study the signs, then test yourself.' },
      step3: { title: 'Track your progress', text: 'See which topics you know well and which need more practice.' },
    },
    plans: {
      eyebrow: 'Plans', title: 'Start free, upgrade when you are ready',
      intro: 'The free plan includes lessons, the sign library and daily practice.',
    },
    faq: {
      eyebrow: 'Questions', title: 'Frequently asked questions',
      official: {
        q: 'Is this the official driving test?',
        a: 'No. This is an independent learning platform. Our mock exams are for practice and do not replace the official examination. Check the official requirements with the responsible authority.',
      },
      languages: { q: 'Which languages can I use?', a: 'Kinyarwanda, English and French. Some content may first be available in one language while translations are reviewed; we show a notice when that happens.' },
      free: { q: 'What is free?', a: 'Creating an account, published lessons, the road sign library and a limited number of practice quizzes every day.' },
      licensed: { q: 'I already have a licence. Is this useful for me?', a: 'Yes. You can refresh your knowledge of signs and safe driving habits, and check yourself with practice questions.' },
      law: {
        q: 'Is the content based on the current law?',
        a: 'Content that describes a legal requirement is only published after a qualified person checks it against the official text, and it shows its source. Safety advice is marked separately from legal requirements.',
      },
      phone: { q: 'Do I need a computer?', a: 'No. The platform works in the browser of any modern smartphone.' },
    },
    cta: { title: 'Ready to start?', text: 'Create your free account and take your first lesson today.' },
  },

  plans: {
    days: '{days} days',
    free: {
      name: 'Free', text: 'Everything you need to start learning.', cta: 'Create a free account',
      features: 'Published lessons|Road sign library|Practice quizzes (up to 10 questions)|5 practice attempts per day|Basic progress',
    },
    premium: {
      name: 'Premium', text: 'More practice and detailed progress for focused preparation.', cta: 'See Premium',
      features: 'Everything in Free|Premium lessons and quizzes|Timed mock exams|Unlimited daily practice|Detailed progress by topic',
      price_soon: 'Price shown when online payment is available',
    },
  },

  auth: {
    accept_prefix: 'I accept the', accept_required: 'Please accept the terms of use to continue.',
    back_to_login: 'Back to sign in', check_email: 'Check your email',
    create_account: 'Create account', email: 'Email address', first_name: 'First name', last_name: 'Last name',
    forgot: 'Forgot password?', forgot_title: 'Reset your password', forgot_subtitle: 'Enter your email and we will send you a link to choose a new password.',
    have_account: 'Already have an account?', no_account: 'New here?', language: 'Preferred language',
    login_title: 'Welcome back', login_subtitle: 'Sign in to continue learning.',
    register_title: 'Create your free account', register_subtitle: 'It takes less than a minute.',
    new_password: 'New password', password: 'Password', password_hint: 'At least 8 characters. Avoid common passwords.',
    reset_title: 'Choose a new password', reset_done: 'Your password has been changed. You can now sign in.',
    reset_sent: 'If an account exists for that email, a reset link is on its way. The link expires after a few days.',
    save_password: 'Save password', send_link: 'Send reset link', sign_in: 'Sign in', sign_out: 'Sign out',
    start_free: 'Start free',
    track_question: 'Which describes you?',
    track_beginner: 'Learning to drive', track_beginner_text: 'Preparing for the driving theory test.',
    track_licensed: 'Licensed driver', track_licensed_text: 'Refreshing my knowledge of signs and safe driving.',
    verify_title: 'Email confirmation', verify_ok: 'Your email address is confirmed. Thank you!',
    verify_failed: 'This link is invalid or has expired. Sign in and request a new one from your dashboard.',
  },

  errors: {
    title: 'Something went wrong', generic: 'Something went wrong. Please try again.',
    network: 'Cannot reach the server. Check your internet connection and try again.',
    forbidden: 'You do not have permission to do this.', not_found: 'We could not find what you were looking for.',
    server: 'The server had a problem. Please try again in a moment.',
    page_missing_title: 'Page not found', page_missing_text: 'The page you opened does not exist or has moved.',
    invalid_credentials: 'The email or password is incorrect.',
    invalid_link: 'This link is invalid or has expired.',
    premium_required: 'This is part of Premium.',
    daily_limit: 'You have reached today’s free practice limit. Come back tomorrow, or upgrade to Premium for unlimited practice.',
    not_enough_questions: 'There are not enough published questions for this choice yet. Try another topic or difficulty.',
    attempt_closed: 'This attempt has already been submitted or the time is over.',
    payments_unavailable: 'Online payment is not available yet. Please contact us to upgrade.',
    in_use: 'This item is in use elsewhere and cannot be deleted. Unpublish it instead.',
    throttled: 'Too many attempts. Please wait a minute and try again.',
  },

  content: {
    kind: { legal: 'Legal requirement', advice: 'Safety advice', practice: 'Practice' },
    fallback: 'This content is not yet available in {wanted}, so it is shown in {shown}.',
    unreviewed: 'Draft content: not yet reviewed. Do not rely on it as legal guidance.',
    not_verified: 'Source not yet verified',
    sources: 'Sources', open_source: 'Open the official source',
    published: 'Published {date}', verified: 'Checked against the source on {date}',
  },

  dashboard: {
    morning: 'Good morning, {name}', afternoon: 'Good afternoon, {name}', evening: 'Good evening, {name}', greeting: 'Hello, {name}',
    sub_beginner: 'Keep going. Every lesson brings you closer to your test.',
    sub_licensed: 'A few minutes of practice keeps your knowledge fresh.',
    welcome_toast: 'Welcome! Your account is ready.',
    verify_title: 'Please confirm your email', verify_text: 'We sent a confirmation link to {email}.',
    verify_resend: 'Send the link again', verify_sent: 'A new link has been sent.',
    continue: 'Continue', continue_where: 'Continue where you left off', next_up: 'Next up', start: 'Start',
    course_progress: 'Course progress', done: 'Done',
    stat_lessons: 'Lessons', stat_practice: 'Practice', stat_exam: 'Latest mock exam',
    lessons_done: '{done} of {total} completed', in_progress_n: '{n} in progress', quizzes_n: '{n} quizzes taken',
    last_exam: 'Taken {date}', no_exam: 'No mock exam yet',
    recommended: 'Recommended for you', no_recommendations: 'No recommendations yet. Complete a lesson or quiz to get some.',
    weak_topics: 'Topics to practise', no_weak_topics: 'No weak topics found yet.', practise_topic: 'Practise',
    recent_activity: 'Recent activity', no_activity: 'Nothing yet. Your activity will appear here.',
    activity_lesson: 'Completed “{title}”', activity_quiz: 'Practice quiz: {percent}%', activity_exam: 'Mock exam: {percent}%',
    no_lessons_title: 'No lessons yet', no_lessons_text: 'Lessons will appear here as soon as they are published.',
    all_done_title: 'All lessons completed', all_done_text: 'Great work! Keep practising to stay sharp.',
    free_text: 'You are on the free plan.', premium_until: 'Premium until {date}', premium_staff: 'Premium access (staff)',
  },

  learn: {
    title: 'Lessons', subtitle: 'Short lessons you can finish in a few minutes.',
    empty_title: 'No courses yet', empty_text: 'Courses will appear here when they are published.',
    no_lessons: 'This course has no published lessons yet.',
    lessons_count: '{done}/{total} lessons', minutes: '{n} min', lesson_n: 'Lesson {n}', lesson_of: 'Lesson {n} of {total}',
  },

  lesson: {
    back_to_course: 'Back to course', objectives: 'In this lesson', remember: 'Remember',
    video: 'Video', play_video: 'Play video', video_data_note: 'Playing the video uses mobile data.',
    complete: 'Mark as complete', complete_next: 'Complete and continue', completed: 'Completed',
    completed_toast: 'Lesson completed', next: 'Next lesson', previous: 'Previous lesson',
    practice_title: 'Test yourself', practice_text: '{n} practice questions are linked to this topic.', practice_cta: 'Practise this topic',
  },

  signs: {
    title: 'Road signs', subtitle: 'Learn what each sign means and what it asks you to do.',
    all: 'All', categories: 'Categories', search: 'Search signs',
    meaning: 'Meaning', what_to_do: 'What to do',
    no_results: 'No signs found', no_results_text: 'Try a different word or category.',
    empty_title: 'No signs published yet',
    empty_text: 'Road signs will appear here once they have been checked against an official source.',
  },

  practice: {
    title: 'Practice', subtitle: 'Answer questions and learn from the explanation after each one.',
    ready_made: 'Ready-made quizzes', custom_title: 'Build your own quiz', mixed: 'Mixed topics',
    topic: 'Topic', all_topics: 'All topics', difficulty: 'Difficulty', any_difficulty: 'Any difficulty',
    easy: 'Easy', medium: 'Medium', hard: 'Hard', count: 'Number of questions',
    start: 'Start practice', start_short: 'Start', resume: 'Resume',
    questions_n: '{n} questions', best: 'Best: {percent}%',
    free_limit: 'Free plan: up to {n} questions per quiz.',
    feedback_note: 'You see the correct answer and explanation after each question.',
    none: 'No practice quizzes yet.', history: 'Recent attempts',
  },

  exams: {
    title: 'Mock exams', subtitle: 'Timed practice tests to check how ready you are.',
    not_official: 'Mock exams are for practice only. They are not the official driving test, and the target score is set by this platform, not by law.',
    none_title: 'No mock exams yet', none_text: 'Mock exams will appear here when they are published.',
    questions: 'Questions', time: 'Time', target: 'Target score', minutes: '{n} minutes',
    open: 'View', start: 'Start the exam', before_you_start: 'Before you start',
    rule_questions: 'You will answer {n} questions.', rule_time: 'You have {n} minutes. The timer keeps running if you leave the page.',
    rule_navigate: 'You can move between questions and flag any you want to come back to.',
    rule_review: 'Correct answers are shown after you submit.', rule_target: 'Practice target: {n}%.',
  },

  runner: {
    question_of: 'Question {n} of {total}', answered_n: '{n} of {total} answered', progress: 'Progress',
    correct: 'Correct', incorrect: 'Not quite', checking: 'Checking…', answers: 'Answer options',
    flag: 'Flag for review', flagged: 'Flagged', next: 'Next question', submit: 'Submit', see_results: 'See results',
    navigator: 'Questions', go_to: 'Go to question {n}',
    legend_answered: 'Answered', legend_flagged: 'Flagged', legend_open: 'Not answered',
    time_left: 'Time left', minutes_left: '{n} min left',
    confirm_title: 'Submit your answers?', confirm_all: 'You have answered every question.',
    confirm_unanswered: 'You still have {n} unanswered questions. Unanswered questions count as incorrect.',
    not_saved: 'Your last answer was not saved. Check your connection and try again.',
    leave: 'Leave',
  },

  result: {
    title_done: 'Quiz complete', title_reached: 'You reached the target', title_not_reached: 'Keep practising',
    target: 'Target: {n}%', reached: 'Target reached', not_reached: 'Target not reached',
    expired: 'Time ran out. Questions without an answer were counted as incorrect.',
    by_topic: 'Results by topic', review: 'Review your answers',
    your_answer: 'Your answer', correct_answer: 'Correct answer', no_answer: 'No answer',
    try_again: 'Try again',
  },

  progress: {
    title: 'Progress', subtitle: 'See what you have learned and what to practise next.',
    lessons: 'Lessons', by_topic: 'By topic', trend: 'Recent scores', trend_label: 'Score trend of recent attempts',
    legend_practice: 'Practice', legend_exam: 'Mock exam', no_scores: 'Take a quiz to see your scores here.',
    exams_n: '{n} mock exams', analytics_locked: 'Detailed analysis by topic is part of Premium.',
  },

  premium: {
    locked_title: 'Premium content', locked_short: 'Premium',
    locked_body: 'This is part of Premium. The free plan still includes lessons, the sign library and daily practice.',
    see_plans: 'See plans',
  },

  profile: {
    title: 'Profile', details: 'Your details', saved: 'Profile saved',
    email_verified: 'Email confirmed', email_unverified: 'Email not confirmed yet',
    change_password: 'Change password', current_password: 'Current password',
    update_password: 'Update password', password_changed: 'Password changed',
  },

  subscription: {
    title: 'Subscription', current: 'Current plan', active: 'Active', upgrade: 'Upgrade to Premium',
    payments: 'Payment history', no_payments: 'No payments yet.',
    status: {
      active: 'Active', pending: 'Pending', expired: 'Expired', cancelled: 'Cancelled',
      initiated: 'Started', succeeded: 'Paid', failed: 'Failed', refunded: 'Refunded',
    },
  },

  about: {
    title: 'About this platform',
    body: 'This platform helps people in Rwanda learn road safety in their own language, prepare for the driving theory test, and keep good habits after they get their licence.|We separate three kinds of content: legal requirements, which must cite an official source checked by a qualified person; safety advice, which is good practice but not law; and practice material.|We are an independent project. We do not issue licences, run examinations or speak for any authority.',
    disclaimer_title: 'Important',
  },

  legal_pages: {
    draft_notice: 'Draft: this page has not yet been reviewed by a lawyer and is not final.',
    terms: 'These terms will describe how the platform may be used, what each plan includes, and how accounts can be closed.|They are being prepared and will be reviewed before the platform is opened to the public.',
    privacy: 'We collect the details you give us (name, email, language) and your learning activity, so we can show your progress.|We never store payment card numbers. Phone numbers used for payments are stored in masked form.|A full privacy policy, written with reference to Rwanda’s data protection law, will be reviewed before public launch.',
  },

  manage: {
    nav: {
      label: 'Management', content: 'Content', administration: 'Administration', back: 'Back to learning',
      overview: 'Overview', courses: 'Courses', lessons: 'Lessons', topics: 'Topics', signs: 'Road signs',
      questions: 'Questions', assessments: 'Quizzes and exams', legal: 'Legal sources', reports: 'Reports',
      users: 'Users', plans: 'Plans', subscriptions: 'Subscriptions', payments: 'Payments', audit: 'Audit log',
    },
    signed_in_as: '{email} · {role}',
    roles: { learner: 'Learner', instructor: 'Instructor', admin: 'Administrator' },
    s: {
      assessment: 'Quiz or exam', category: 'Category', course: 'Course', lesson: 'Lesson', payment: 'Payment', plan: 'Plan',
      provision: 'Provision', question: 'Question', sign: 'Sign', source: 'Legal source', subscription: 'Subscription',
      topic: 'Topic', user: 'User',
    },
    c: {
      action: 'Action', content: 'Content', date: 'Date', granted_by: 'Granted by', joined: 'Joined', languages: 'Languages',
      lessons: 'Lessons', missing_language: 'Missing a language', name: 'Name', period: 'Period', provider: 'Provider',
      provisions: 'Provisions', question: 'Question', recorded_by: 'Recorded by', title: 'Title', total: 'Total',
      used: 'Times used', verified: 'Verified', what: 'Item', who: 'Who',
    },
    f: {
      account_active: 'Account active', account_active_hint: 'Untick to block sign-in. Accounts are never deleted here.',
      active: 'Active', active_hint: 'Inactive questions are not used in new quizzes.',
      amount: 'Amount (RWF)', audience: 'Audience', audience_all: 'Everyone',
      body: 'Lesson text', body_hint: 'Use ## for headings, - for lists and **bold**. Do not state laws or fines unless linked to a verified provision.',
      code: 'Code', code_hint: 'A short unique code, for example the reference used in the official sign catalogue.',
      cover: 'Cover image', description: 'Description', duration: 'Duration', duration_days: 'Duration (days)',
      explanation: 'Explanation', explanation_hint: 'Shown after the learner answers. Explain why, briefly.',
      features: 'Features', feedback: 'Show answers', feedback_immediate: 'After each question', feedback_end: 'After submitting',
      gazette: 'Official Gazette reference', icon: 'Icon', icon_hint: 'Name of a Lucide icon, for example "signpost".',
      instructions: 'Instructions', key_points: 'Key points', kind: 'Content type', last_checked: 'Last checked',
      legal_refs: 'Legal provisions', legal_refs_hint: 'Required for legal requirements. Only verified provisions allow publishing.',
      lessons: 'Linked lessons', minutes: 'Estimated minutes',
      needs_review: 'Needs review', needs_review_hint: 'Keep ticked until a qualified reviewer has checked this item.',
      note: 'Note', notes: 'Notes', objectives: 'Objectives', one_per_line: 'One item per line.',
      pass_mark: 'Target score (%)', pass_mark_hint: 'A practice target chosen by this platform, not an official pass mark.',
      phone: 'Payer phone', phone_hint: 'Stored masked: only the last digits are kept visible.',
      plan_active_hint: 'Inactive plans are hidden from learners.', position: 'Order', premium: 'Premium only',
      price: 'Price (RWF)', provision_hint: 'For example "Article 12, paragraph 2".',
      published: 'Published', published_hint: 'Visible to learners once its translation is approved.',
      published_on: 'Published on', publisher: 'Publisher', question_image: 'Question image', receipt: 'Receipt or reference',
      reference_number: 'Reference number', role: 'Role', sign: 'Road sign', sign_image: 'Sign image',
      slug: 'Web address name', slug_hint: 'Lowercase letters, numbers and hyphens, for example "sharing-the-road".',
      status: 'Status', status_hint: 'Only "in force" or "amended" sources can support published legal content.',
      summary: 'Summary', time_limit: 'Time limit (seconds)', time_limit_hint: 'Leave empty for no time limit.',
      topics: 'Topics', topics_hint: 'Leave empty to draw questions from every topic.', type: 'Type', url: 'Link to official text',
      verified_hint: 'Set only after reading the provision in the official text.', verified_on: 'Verified on',
    },
    review: { draft: 'Draft', in_review: 'In review', approved: 'Approved' },
    review_status: 'Review status',
    review_hint: 'Only approved translations are shown to learners.',
    review_policy: 'Kinyarwanda and French translations must be checked by a fluent reviewer before they are approved. Legal content must also be checked against the official text.',
    reviewed_at: 'Last reviewed {date}',
    legal_status: { unverified: 'Not verified', in_force: 'In force', amended: 'Amended', repealed: 'Repealed' },
    sub_status: { active: 'Active', pending: 'Pending', expired: 'Expired', cancelled: 'Cancelled' },
    actions: 'Actions', add_answer: 'Add answer', answer: 'Answer', correct: 'Correct',
    options: 'Answer options ({lang})', options_hint: 'Mark exactly one correct answer. Options are locked once learners have answered the question.',
    count: '{n} items', edit: 'Edit', edit_item: 'Edit {name}', new_item: 'New {name}',
    empty: 'Nothing here yet.', empty_search: 'Nothing matches your search.', search: 'Search',
    saved: 'Saved', deleted: 'Deleted', cancelled: 'Cancelled', deactivated: 'Deactivated', selected: 'Selected',
    delete_title: 'Delete this item?', delete_text: 'This cannot be undone. Items in use cannot be deleted; unpublish them instead.',
    fix_errors: 'Please fix the highlighted fields.',
    upload: 'Upload image', image_after_save: 'Save the item first, then add an image.',
    image_rules: 'PNG, JPG or WebP, up to 2 MB.', image_uploaded: 'Image uploaded',
    overview_text: 'How much content exists and how much still needs review.',
    legal_attention: 'Legal sources need verification',
    legal_attention_text: '{sources} legal sources and {refs} provisions are not verified yet. Legal content cannot be published until they are.',
    legal_rule: 'Legal requirements can only be published when linked to a provision verified against an official source that is in force. Mark general guidance as safety advice.',
    legal_text: 'Official documents that lessons, signs and questions cite. Record the gazette reference and check each one against the official text.',
    provisions: 'Provisions', sign_categories: 'Sign categories',
    signs_rule: 'Only publish a sign after checking its image and meaning against an authoritative Rwandan source.',
    questions_rule: 'Write clear questions with one correct answer. Questions about legal rules must link a verified provision.',
    assessments_rule: 'Mock exams are practice tests. Do not present them as the official examination or claim an official pass mark.',
    topics_text: 'Topics group lessons and questions, and drive recommendations.',
    plans_text: 'Prices shown to learners. Changes do not affect subscriptions already granted.',
    payments_text: 'All payments, including those recorded manually.',
    audit_text: 'A record of every change made in the management area.',
    reports_text: 'Activity on the platform.',
    users_rule: 'You cannot remove your own administrator role ({email}). Role changes are recorded in the audit log.',
    user_search_hint: 'Type at least 2 characters of the email or name.',
    grant: 'Grant Premium', grant_text: 'Give a user Premium without a payment, for example for a school partnership or a support case. This is recorded in the audit log.',
    record: 'Record payment', record_payment: 'Record a manual payment',
    record_warning: 'Only record a payment you have confirmed was received, for example on your mobile money statement. This activates the plan immediately.',
    no_provider_title: 'Online payment is not connected',
    no_provider_text: 'No payment provider has been integrated and tested yet. Learners cannot pay online; record confirmed payments manually here.',
    r: {
      users: 'Users', new_30: '{n} new in the last 30 days', active_7: 'Active in the last 7 days',
      lessons_completed: 'Lessons completed', revenue: 'Payments received', last_30: 'Last 30 days',
      signups: 'Sign-ups (last 30 days)', no_signups: 'No sign-ups in this period.', learning: 'Learning',
      attempts: 'Quiz attempts (30 days)', exams: 'Mock exams (30 days)', pass_rate: 'Mock exams reaching target',
      subscriptions: 'Active subscriptions', published: 'Published lessons / signs / active questions',
      by_role: 'By role: {roles}',
    },
  },
}

export default en
