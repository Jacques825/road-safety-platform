"""
python manage.py seed_starter_content

Loads STARTER content so the platform can be developed and demonstrated.

What it is:
* General road-safety ADVICE (seat belts, distraction, vulnerable road
  users...). It states no Rwandan legal provision, limit or penalty.
* Written in English only. Kinyarwanda and French learners see the
  English text with a "not yet available in your language" notice.
  Short Kinyarwanda/French names for topics and categories are DRAFTS.
* Everything is marked needs_review / "in review": with
  CONTENT_SHOW_UNREVIEWED=false (production) learners see none of it
  until an instructor has checked and approved it.

What it is not:
* No traffic signs: accurate official sign images and meanings must come
  from an authoritative source.
* No legal lessons: the legal source below is recorded as UNVERIFIED.

Safe to run more than once: existing items (matched by slug) are left alone.
"""

from datetime import date

from django.core.management.base import BaseCommand
from django.db import transaction

from assessments.models import (
    AnswerOption,
    AnswerOptionTranslation,
    Assessment,
    AssessmentTranslation,
    Question,
    QuestionTranslation,
)
from core.models import ContentKind, ReviewStatus
from courses.models import Course, CourseTranslation, Lesson, LessonTranslation, Topic, TopicTranslation
from legal.models import LegalSource
from traffic_signs.models import SignCategory, SignCategoryTranslation

IN_REVIEW, DRAFT = ReviewStatus.IN_REVIEW, ReviewStatus.DRAFT

TOPICS = [
    # slug, lucide icon, {lang: name}
    ("seat-belts", "shield-check", {"en": "Seat belts and passenger safety", "fr": "Ceintures de sécurité et passagers"}),
    ("vulnerable-road-users", "footprints",
     {"en": "Pedestrians, cyclists and motorcyclists", "fr": "Piétons, cyclistes et motocyclistes"}),
    ("distraction", "smartphone", {"en": "Distraction and phone use", "fr": "Distraction et téléphone"}),
    ("alcohol-fatigue", "moon", {"en": "Alcohol and fatigue", "fr": "Alcool et fatigue"}),
    ("defensive-driving", "eye", {"en": "Defensive driving", "fr": "Conduite défensive"}),
]

SIGN_CATEGORIES = [
    ("warning", {"en": "Warning signs", "fr": "Panneaux de danger", "rw": "Ibyapa biburira"}),
    ("prohibition", {"en": "Prohibition signs", "fr": "Panneaux d'interdiction", "rw": "Ibyapa bibuza"}),
    ("mandatory", {"en": "Mandatory signs", "fr": "Panneaux d'obligation", "rw": "Ibyapa bitegeka"}),
    ("priority", {"en": "Priority signs", "fr": "Panneaux de priorité", "rw": "Ibyapa by'ubanzirizo"}),
    ("information", {"en": "Information signs", "fr": "Panneaux d'indication", "rw": "Ibyapa bitanga amakuru"}),
]

LESSONS = [
    {
        "slug": "seat-belts", "topic": "seat-belts", "minutes": 6,
        "title": "Seat belts: every seat, every trip",
        "summary": "Why a seat belt matters even on a short trip, and how to wear it properly.",
        "objectives": "Explain what happens to an unbelted person in a crash\n"
                      "Wear a seat belt correctly\nKnow why airbags do not replace seat belts",
        "body": """## What happens in a crash
When a vehicle stops suddenly, everything inside it keeps moving at the speed the vehicle was travelling. A person without a seat belt is thrown forward into the steering wheel, the dashboard, the windscreen or other passengers, and can be thrown out of the vehicle.

A seat belt holds you in your seat and spreads the force of the crash over the strongest parts of your body: your hips, chest and shoulders.

## Every trip, every seat
Many serious crashes happen close to home, on short and familiar journeys. Passengers in the back seat need a belt too: an unbelted rear passenger can be thrown forward and injure the people in front.

## Wearing it properly
- The lap part goes **low across the hips**, not across the stomach.
- The shoulder part goes **across the middle of the chest and the collarbone**, never under the arm or behind the back.
- The belt should be flat, not twisted, and fairly tight.
- If you are pregnant, place the lap part below the bump.

> Airbags are designed to work **together with** seat belts. Without a belt, an airbag cannot protect you properly and can even cause injury.

## Children
Children need a restraint suited to their size, such as a child seat or booster seat, until an adult belt fits them correctly.""",
        "key_points": "Wear a seat belt on every trip, including short ones\nRear passengers need belts too\n"
                      "Lap belt low across the hips; shoulder belt across chest and collarbone\n"
                      "Airbags work with seat belts, not instead of them",
    },
    {
        "slug": "vulnerable-road-users", "topic": "vulnerable-road-users", "minutes": 7,
        "title": "Sharing the road with pedestrians, cyclists and motorcyclists",
        "summary": "People walking, cycling or riding motorcycles have little protection. Here is how to keep them safe.",
        "objectives": "Recognise situations where pedestrians and riders are at risk\n"
                      "Check blind spots before turning or changing lanes\nGive cyclists and motorcyclists enough space",
        "body": """## Why they are vulnerable
A pedestrian, cyclist or motorcyclist has no metal body, seat belt or airbag around them. In a collision with a car, they are almost always the ones who are badly hurt.

## Where to take extra care
- Near **schools, markets, bus stops and busy town centres**, where people may step into the road suddenly.
- When children are nearby: they are small, hard to see and may not judge speed well.
- At **night and in the rain**, when people in dark clothing are very hard to see.

Slow down in these places and be ready to stop.

## Motorcycles and blind spots
Motorcycles, including moto-taxis, are narrow and fast and can easily hide in your blind spot. Before you turn, change lanes or pull out:
- check your mirrors,
- **look over your shoulder** at the blind spot,
- signal early so others know what you plan to do.

## Overtaking and passing
Give cyclists and motorcyclists plenty of room when you pass them. They may need to move around potholes or be pushed by wind.

## Opening doors
Before opening a car door on the road side, check for cyclists and motorcycles. A door opened suddenly can cause a serious crash.""",
        "key_points": "Slow down near schools, markets and bus stops\nCheck mirrors AND blind spots before turning\n"
                      "Leave plenty of room when passing cyclists and motorcyclists\nCheck behind you before opening a door",
    },
    {
        "slug": "phones-and-distraction", "topic": "distraction", "minutes": 5,
        "title": "Phones and other distractions",
        "summary": "A few seconds looking away is enough to travel a long way blind.",
        "objectives": "Estimate how far a vehicle travels while you look away\nPlan to avoid using a phone while driving",
        "body": """## A few seconds is a long way
At **50 km/h** a vehicle covers about **14 metres every second**. Looking at a phone for just two seconds means driving about 28 metres without seeing the road. At higher speeds the distance is even greater.

## Distraction is more than your eyes
Driving safely needs your eyes on the road, your hands ready to steer and your mind on the traffic. A phone conversation takes your attention away from the road even when your eyes are looking forward, which is why research finds that hands-free calls still distract drivers.

## How to avoid it
- Set your route and music **before** you start.
- Put the phone where you cannot reach it, or switch on a driving or do-not-disturb mode.
- If you must call or answer a message, **stop in a safe place first**.
- Ask a passenger to handle the phone for you.

Other distractions include eating, adjusting the radio for a long time, and looking at things beside the road. Deal with them before you drive or after you stop.""",
        "key_points": "At 50 km/h you travel about 14 metres every second\nStop in a safe place before using your phone\n"
                      "Hands-free calls still take your attention away",
    },
    {
        "slug": "alcohol-and-fatigue", "topic": "alcohol-fatigue", "minutes": 6,
        "title": "Alcohol, tiredness and driving",
        "summary": "Both slow your reactions and weaken your judgement. Know the signs and plan ahead.",
        "objectives": "Describe how alcohol affects driving\nRecognise the warning signs of tiredness\nPlan a safe way home",
        "body": """## Alcohol
Alcohol slows your reactions, blurs your vision and makes you feel more confident than you should. Even a small amount affects your driving.

Only **time** removes alcohol from your body. Coffee, cold water or fresh air may make you feel more awake, but they do not make you sober.

> Rwandan law sets rules on alcohol and driving. The exact limits will be explained in a separate lesson once they have been checked against the official text of the law.

The safest plan is simple: if you are going to drink, do not drive. Arrange another way home before you start.

## Tiredness
A tired driver can fall asleep for a few seconds without noticing: a "micro-sleep". At normal road speeds, a few seconds asleep can be fatal.

Warning signs:
- yawning and heavy eyelids,
- not remembering the last few kilometres,
- drifting out of your lane or missing turns.

If you notice these signs, **stop in a safe place and rest**. Opening the window or turning up the radio does not fix tiredness. On long journeys, plan regular breaks.""",
        "key_points": "Only time sobers you up\nIf you drink, do not drive: plan another way home\n"
                      "Feeling sleepy? Stop safely and rest\nPlan breaks on long journeys",
    },
    {
        "slug": "defensive-driving", "topic": "defensive-driving", "minutes": 7,
        "title": "Defensive driving: expect the unexpected",
        "summary": "Drive so that you can avoid a crash even when other people make mistakes.",
        "objectives": "Keep a safe following distance\nScan ahead and anticipate hazards\nAdapt your driving to the conditions",
        "body": """## What defensive driving means
A defensive driver assumes that other road users may make mistakes, and drives in a way that leaves time and space to avoid them.

## Keep your distance
Leave enough space to stop if the vehicle in front brakes suddenly. A common way to check is the **two-second rule**: when the vehicle in front passes a fixed point, such as a pole, count "one thousand and one, one thousand and two". If you reach the point before you finish counting, you are too close.

**Increase the gap** in rain, at night, on gravel and behind large vehicles that block your view.

## Look far ahead
Don't watch only the vehicle in front of you. Look as far ahead as you can and check your mirrors regularly. Watch for:
- people about to cross,
- vehicles that might pull out,
- brake lights several vehicles ahead,
- potholes and animals.

## Be predictable
Signal early, keep a steady speed and avoid sudden moves. Other people can only avoid you if they understand what you are going to do.

## Match your speed to the conditions
A speed that is safe on a dry, open road in daylight can be dangerous in rain, fog, darkness or busy streets. Drive at a speed that lets you stop within the distance you can see to be clear.""",
        "key_points": "Expect others to make mistakes\nKeep at least two seconds behind, more in bad conditions\n"
                      "Look far ahead and check mirrors often\nSignal early and drive predictably",
    },
]

QUESTIONS = [
    # topic, lesson, difficulty, prompt, explanation, [options], correct index
    ("seat-belts", "seat-belts", "easy", "When should you wear a seat belt?",
     "Many serious crashes happen on short, familiar journeys, so a seat belt is needed on every trip.",
     ["Only on long journeys", "On every trip, including short ones", "Only on fast roads"], 1),
    ("seat-belts", "seat-belts", "medium", "Where should the lap part of a seat belt sit?",
     "Low across the hips, so the force of a crash goes into the strong hip bones rather than the soft stomach.",
     ["Across the stomach", "Low across the hips", "Behind the back"], 1),
    ("seat-belts", "seat-belts", "easy", "Which statement about airbags is true?",
     "Airbags are designed to work together with seat belts. Without a belt, an airbag cannot protect you properly.",
     ["An airbag means you don't need a seat belt", "Airbags work together with seat belts",
      "Airbags protect only rear passengers"], 1),
    ("seat-belts", "seat-belts", "medium", "Why should rear-seat passengers wear seat belts?",
     "In a crash an unbelted rear passenger is thrown forward and can injure themselves and the people in front.",
     ["They don't need to", "Only to avoid being seen without one",
      "An unbelted rear passenger can be thrown forward and injure others"], 2),
    ("vulnerable-road-users", "vulnerable-road-users", "easy",
     "You are driving past a school and children are near the road. What should you do?",
     "Children are small, hard to see and may run into the road. Slowing down gives you time to stop.",
     ["Keep your speed and sound the horn", "Slow down and be ready to stop", "Overtake other vehicles quickly"], 1),
    ("vulnerable-road-users", "vulnerable-road-users", "medium",
     "Before turning or changing lanes, what is the safest way to check for motorcycles?",
     "Motorcycles can hide in your blind spot, which mirrors do not show. Look over your shoulder as well.",
     ["Use your mirrors only", "Check your mirrors and look over your shoulder at the blind spot",
      "Signal; that is enough"], 1),
    ("vulnerable-road-users", "vulnerable-road-users", "easy", "How should you pass a cyclist?",
     "Cyclists may need to move around potholes or be pushed by wind, so give them plenty of room.",
     ["As close as possible to save time", "Give them plenty of space", "Sound the horn and pass quickly"], 1),
    ("vulnerable-road-users", "vulnerable-road-users", "medium",
     "You have parked at the roadside. What should you do before opening your door?",
     "A door opened suddenly in front of a cyclist or motorcyclist can cause a serious crash.",
     ["Open it quickly", "Check for cyclists and motorcycles coming from behind", "Sound the horn first"], 1),
    ("distraction", "phones-and-distraction", "hard",
     "You drive at 50 km/h and look at your phone for 2 seconds. About how far do you travel without watching the road?",
     "50 km/h is about 14 metres per second, so 2 seconds is about 28 metres.",
     ["About 3 metres", "About 28 metres", "About 100 metres"], 1),
    ("distraction", "phones-and-distraction", "easy", "You need to make an urgent phone call while driving. What should you do?",
     "Stopping in a safe place lets you give the call your full attention without putting anyone at risk.",
     ["Call while driving slowly", "Stop in a safe place first, then call", "Send a text message instead"], 1),
    ("alcohol-fatigue", "alcohol-and-fatigue", "easy", "After drinking alcohol, what removes it from your body?",
     "Only time. Coffee or a cold shower may make you feel more awake, but you are still affected by alcohol.",
     ["Strong coffee", "A cold shower", "Only time"], 2),
    ("alcohol-fatigue", "alcohol-and-fatigue", "easy", "You feel very sleepy on a long journey. What is the safest action?",
     "Tiredness can cause micro-sleeps. Stopping safely and resting is the only real fix.",
     ["Open the window and continue", "Turn the radio up", "Stop in a safe place and rest"], 2),
    ("defensive-driving", "defensive-driving", "medium",
     "It starts to rain heavily. What should you do with your following distance?",
     "Stopping distances are longer on wet roads and visibility is worse, so you need a bigger gap.",
     ["Keep it the same", "Increase it", "Reduce it to keep up with traffic"], 1),
    ("defensive-driving", "defensive-driving", "easy", "What does defensive driving mean?",
     "Defensive drivers expect that others may make mistakes and leave time and space to avoid a crash.",
     ["Driving fast to get out of danger", "Anticipating hazards and other people's mistakes",
      "Always insisting on your right of way"], 1),
]


def _add_translation(model, parent, language, status, **fields):
    model.objects.get_or_create(parent=parent, language=language, defaults={"review_status": status, **fields})


class Command(BaseCommand):
    help = "Load starter road-safety ADVICE content (English, marked for review). Safe to run twice."

    @transaction.atomic
    def handle(self, *args, **options):
        topics = {}
        for position, (slug, icon, names) in enumerate(TOPICS):
            topic, _ = Topic.objects.get_or_create(slug=slug, defaults={"icon": icon, "position": position})
            for language, name in names.items():
                _add_translation(TopicTranslation, topic, language, IN_REVIEW if language == "en" else DRAFT,
                                 name=name)
            topics[slug] = topic

        for position, (slug, names) in enumerate(SIGN_CATEGORIES):
            category, _ = SignCategory.objects.get_or_create(slug=slug, defaults={"position": position})
            for language, name in names.items():
                _add_translation(SignCategoryTranslation, category, language,
                                 IN_REVIEW if language == "en" else DRAFT, name=name)

        course, _ = Course.objects.get_or_create(
            slug="road-safety-basics",
            defaults={"audience": Course.Audience.ALL, "is_published": True, "position": 0},
        )
        _add_translation(CourseTranslation, course, "en", IN_REVIEW, title="Road safety basics",
                         summary="Practical habits that protect you and everyone around you on the road. "
                                 "Useful whether you are learning to drive or have driven for years.")
        _add_translation(CourseTranslation, course, "fr", DRAFT, title="Les bases de la sécurité routière",
                         summary="Des habitudes concrètes pour vous protéger, vous et les autres usagers.")

        lessons = {}
        for position, data in enumerate(LESSONS, start=1):
            lesson, _ = Lesson.objects.get_or_create(
                course=course, slug=data["slug"],
                defaults={"topic": topics[data["topic"]], "content_kind": ContentKind.SAFETY_ADVICE,
                          "is_published": True, "needs_review": True, "position": position,
                          "estimated_minutes": data["minutes"]},
            )
            _add_translation(LessonTranslation, lesson, "en", IN_REVIEW, title=data["title"],
                             summary=data["summary"], objectives=data["objectives"], body=data["body"],
                             key_points=data["key_points"])
            lessons[data["slug"]] = lesson

        if not Question.objects.exists():
            for topic, lesson, difficulty, prompt, explanation, options, correct in QUESTIONS:
                question = Question.objects.create(topic=topics[topic], difficulty=difficulty,
                                                   content_kind=ContentKind.SAFETY_ADVICE, is_active=True,
                                                   needs_review=True)
                question.lessons.add(lessons[lesson])
                _add_translation(QuestionTranslation, question, "en", IN_REVIEW, prompt=prompt,
                                 explanation=explanation)
                for index, text in enumerate(options):
                    option = AnswerOption.objects.create(question=question, is_correct=index == correct,
                                                         position=index)
                    _add_translation(AnswerOptionTranslation, option, "en", IN_REVIEW, text=text)

        practice, _ = Assessment.objects.get_or_create(
            slug="road-safety-quick-quiz",
            defaults={"kind": Assessment.Kind.PRACTICE, "question_count": 5, "feedback_timing": "immediate",
                      "is_published": True, "position": 0},
        )
        _add_translation(AssessmentTranslation, practice, "en", IN_REVIEW, title="Quick road-safety quiz",
                         description="Five questions with an explanation after each answer.")

        mock, _ = Assessment.objects.get_or_create(
            slug="road-safety-mock-exam",
            defaults={"kind": Assessment.Kind.MOCK_EXAM, "question_count": 10, "time_limit_seconds": 15 * 60,
                      "pass_mark_percent": 70, "feedback_timing": "after_submit", "is_published": True,
                      "position": 1},
        )
        _add_translation(
            AssessmentTranslation, mock, "en", IN_REVIEW, title="Road-safety practice exam",
            description="Ten questions, fifteen minutes. See your results and explanations at the end.",
            instructions="Answer all ten questions within 15 minutes. You can move between questions and "
                         "change your answers until you submit.\nThe 70% pass mark is a practice target set "
                         "by this platform. It is not the pass mark of the official driving theory examination, "
                         "and this result is not an official result.",
        )

        LegalSource.objects.get_or_create(
            reference_number="Law N° 014/2026 of 06/03/2026",
            defaults={
                "title": "Law governing road traffic (Law N° 014/2026 of 06/03/2026)",
                "publisher": "Official Gazette of the Republic of Rwanda (Ministry of Justice)",
                "gazette_reference": "Official Gazette n° Special of 10/03/2026",
                "published_on": date(2026, 3, 10),
                "url": "https://www.minijust.gov.rw/fileadmin/user_upload/Minijust/Official_gazettes_2/"
                       "____2026_Igazeti_ya_Leta/______WERURWE-March-Mars/"
                       "OG_n___Special_of_10.03.2026__Ikoreshwa_ry_umuhanda.pdf",
                "status": LegalSource.Status.UNVERIFIED,
                "notes": "Publication found on 2026-12-10 (Ministry of Justice gazette PDF). Press reports say it "
                         "replaces the 1987 road traffic code and that some provisions (e.g. the demerit point "
                         "system) depend on ministerial orders. Not yet read article by article; the status of "
                         "implementing orders is unconfirmed. A qualified reviewer must verify before any "
                         "provision is used in a lesson.",
            },
        )

        self.stdout.write(self.style.SUCCESS(
            f"Starter content ready: {Topic.objects.count()} topics, {SignCategory.objects.count()} sign "
            f"categories, {Lesson.objects.count()} lessons, {Question.objects.count()} questions, "
            f"{Assessment.objects.count()} assessments. Everything is marked for review."
        ))
