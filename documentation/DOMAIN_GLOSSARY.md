# Domain Glossary

The shared language of LearnCraft Spanish as this frontend presents it: learners and their flashcards and quizzes, coaching, and staff content tools.

Entity fields live in `@learncraft-spanish/shared`, not here. A _Schema_ line names the folder under the package's `src/domain/` that owns an entity's definition.

## People & Roles

**App User**:
Whoever is logged in to the app: any tier of Student, a Free User, a Coach, or an Admin.
_Schema_: `appUser`
_Note_: the shared `AppUser` schema holds only the logged-in person's student record, so Free Users, and Coaches or Admins without a student record, have none.

**Student**:
A person with an app student record, which carries their Course, Current Lesson, Cohort, and level of app access.
_Avoid_: user
_Schema_: `student`

**Limited Student**:
A Student on the lower membership tier: a one-time payment for lifetime access to audio quizzes only.
_Avoid_: limited user

**Free User**:
A logged-in person without app access, either never a Student or a Student whose role is `none` after cancelling their membership. Free Users can still take Official Quizzes.
_Avoid_: guest

**Coaching Student**:
A current or former paying coaching client, recorded in student records separately from the Student record. Usually the same human as a Student, matched only informally by email.
_Avoid_: SR Student, student (when the coaching record is meant)
_Schema_: `sr-student`

**Coach**:
Staff who coach Coaching Students through calls, homework, and Weekly Records, and who can use the app on any Student's behalf.
_Avoid_: staff, tutor
_Schema_: `coach`

**Admin**:
Staff with access to content and data tools on top of every Coach tool. An Admin may coach no one, be a coach team lead with their own students, or be a Coach with an extra responsibility such as creating Examples or grading homework.

**Primary Coach**:
The Coach responsible for a Coaching Student, their Membership, and their Weekly Records.

**Homework Corrector**:
The Coach who graded an Assignment; not necessarily the student's Primary Coach.

**Using as Student**:
A Coach or Admin has chosen to use the app as a Student. Until they do, staff see their staff tools and cannot open student tools such as My Flashcards, apart from the read-only catalog tools. Only a Student whose role is `student` can be used this way, not a Limited Student.
_Code_: `src/hexagon/application/coordinators/hooks/useUsingAsStudent.ts`, `canUseAsStudent` in `src/hexagon/domain/studentAccess.ts`

**Active Student**:
The Student whose records the app is showing: the signed-in person, unless a Coach or Admin has picked another Student. `isOwnUser` is true when the Active Student is the signed-in person.
_Avoid_: selected student, current user
_Code_: `src/hexagon/application/coordinators/hooks/useActiveStudent.ts`

**Home View**:
Which home screen `/` shows, worked out from the person's roles: `student`, `staffTools`, `limited` or `free`. Staff get `staffTools` until they are Using as Student, then `student`. Only the `student` view gets the student nav.
_Code_: `resolveHomeView` in `src/hexagon/domain/studentAccess.ts`

## Curriculum

**Course**:
A curriculum made of numbered Lessons and their Official Quizzes, such as "LearnCraft Spanish" or "Spanish in One Month".
_Avoid_: Program (legacy name that survives in some tables and endpoints, e.g. `relatedProgram`)
_Schema_: `courses`

**Lesson**:
One numbered unit of a Course. A student is meant to complete one Lesson each weekday.
_Schema_: `lessons`

**Course Prerequisite**:
A Course whose Lessons count as earlier Lessons of another Course, so a Lesson Range can reach back into it.

**Current Lesson**:
The Lesson a Student's record says they are on, set by their Cohort or by staff.

**Last Studied Lesson**:
The Lesson a learner most recently studied on this device, used to default their quizzes. Works for Free Users too.

**Cohort**:
A lettered group (A–J) of Students who move through a Course on a shared schedule; the Course tracks one Current Lesson per Cohort.
_Note_: every Student is given a Cohort letter, but only a small fraction actually follow a cohort schedule. Last Studied Lesson exists so lesson tracking works for everyone else.

**Lesson Range**:
A from-Lesson and to-Lesson a Student picks to narrow a quiz to recent material, such as their latest 20 Lessons.

**Include Unpublished**:
A filter setting that adds unpublished Courses and Lessons to the Course and Lesson pickers. Only Admins see the toggle, in the Flashcard Finder and Flashcard Manager filters. Without it the pickers list published Courses only.
_Code_: `src/hexagon/application/queries/useCoursesWithLessons.ts`, `src/hexagon/interface/components/studentFlashcards/FilterSection/FilterSection.tsx`

## Examples & Vocabulary

**Example**:
A Spanish sentence with its English translation, tagged with the Vocabulary it uses and usually carrying Spanish and English audio.
_Avoid_: sentence
_Schema_: `example`

**Vocabulary Complete**:
An Example whose Vocabulary tags are all recorded and verified as correct by a Coach.

**Spanglish**:
An Example whose Spanish side deliberately mixes in English words, used in early Lessons before the student knows enough vocabulary for full Spanish sentences. Students can exclude them from quizzes.

**Vocabulary**:
A single Spanish word in one sense, identified by its word and Descriptor, with one or more Spellings, a Part of speech and Tags. Older items also have a Subcategory. "Vocab" is accepted shorthand for one Vocabulary item.
_Avoid_: word
_Schema_: `vocabulary`

**Descriptor**:
A short English gloss that tells apart Vocabulary items sharing the same word.

**Spelling**:
A written form in which a Vocabulary item appears in Examples. A student's **Known Spellings** are the Spellings they have met by a given Lesson.

**Matched Spelling**:
The Spelling through which an Example links a Vocabulary item: the form the Example's Spanish text contains. A link may have none, for items with no fixed string in the sentence.
_Schema_: `example` (`vocabularyLinks`)

**Part of speech**:
What kind of word a Vocabulary item is: one of the nine usual ones, or Sentence structure for an item that describes how a sentence is built. Empty until someone sorts the item.

**Tag**:
A grammar fact about a Vocabulary item, such as "Plural adds -es" or "Indicative preterite". The app shows an item's Tags except the ones about irregularity. Not the same as a Skill Tag, which filters Examples.
_Schema_: `vocabulary_tags`

**Subcategory**:
A themed group of Vocabulary within one part of speech, such as "Time, general". Being retired: nothing in the app shows it or filters by it.

**Cluster/Idiom**:
A phrase taught as one Vocabulary item, such as _por fin_. People mark the item by hand; the mark says nothing about its part of speech or Subcategory.
_Schema_: `vocabulary` (`clusterIdiom`)

**Skill Tag**:
A label used to filter Examples, pointing at one Vocabulary item, Idiom or Verb, at one Part of speech or Tag, or at every Cluster/Idiom at once. Tags about irregularity or plural spelling can't be one.
_Schema_: `vocabulary`

## Flashcards & SRS

**Flashcard**:
An Example a Student has collected for spaced-repetition review.
_Avoid_: card
_Schema_: `flashcard`

**Collect**:
To add an Example to a Student's Flashcards. Collected Flashcards are **owned**.
_Avoid_: add, save

**Custom Flashcard**:
A Flashcard made on request for one Student, using words they are actively trying to learn, rather than drawn from the premade Examples taught to everyone. Usually has no audio, no Vocabulary tags, and is not Vocabulary Complete. Delivered by assigning an Example.

**SRS**:
The spaced repetition system that schedules when each owned Flashcard is next due, based on how the Student rated it.
_Avoid_: SM-2

**Interval**:
The number of days until a Flashcard is next due for review.

**Easy / Hard / Viewed**:
How a Flashcard review is recorded: Easy lengthens the Interval, Hard shortens it, and Viewed (seen but not rated) leaves it unchanged. The exact rule lives in `src/hexagon/domain/srs.ts`.

## Quizzes

**Quiz**:
A practice session over a set of Examples. Every quiz has a source (Official, Custom, or My Flashcards) and a format (Text or Audio).
_Avoid_: drill

**Official Quiz**:
A curated, published quiz for one Lesson of a Course. The only quiz grouping students talk about.
_Schema_: `quiz`

**Quiz Group**:
An internal grouping that ties a set of Official Quizzes to a Course, such as "LearnCraft Spanish" and the much larger "LearnCraft Spanish Extended", each with one quiz per Lesson.
_Schema_: `quiz-group`

**Custom Quiz**:
A quiz a learner builds from filters such as Lesson Range, Skill Tags, and excluding Spanglish.

**My Flashcards Quiz**:
A quiz over a Student's owned Flashcards.

**Text Quiz**:
A quiz that shows one side of each Example as text, then reveals the other.

**Start with Spanish**:
The Text Quiz setting that shows the Spanish side first.
_Avoid_: Spanish First, English First

**SRS Quiz**:
A Text Quiz over a Student's owned Flashcards in which each card is rated Easy or Hard.

**Audio Quiz**:
A quiz played through each Example's Spanish and English audio, as either a Listening Quiz or a Speaking Quiz. The student's voice is never recorded.

**Listening Quiz**:
An Audio Quiz that plays the Spanish, gives the student time to understand it, then gives the English.

**Speaking Quiz**:
An Audio Quiz that plays the English, gives the student time to say the Spanish aloud, then plays the Spanish.

**Quiz Session**:
One sitting of one quiz by a Student or Limited Student, recorded so the team can see how quizzes are used. A new session starts each time a quiz starts or restarts, and records the furthest card reached, the quiz length, and whether the student reached the end screen. Quizzes taken by Free Users, Coaches or Admins, or anyone using the app on a Student's behalf, are not recorded. The frontend keeps unsent sessions on the device and sends them to the API in the background, never in the student's way.
_Schema_: `quizSession`
_Note_: a quiz's skill tags are recorded as their keys (`skillTagKeys`), plus a Quiz Preset when one was used. An Official Quiz has no lesson range of its own.
_Note_: a course with prerequisites (Post-Challenge, Post-Podcast) selects a virtual "from" lesson meaning "all the prerequisite lessons". That is recorded as the selected course with a null `fromLesson` (from the start of the prerequisites) and the real `toLesson`. When the range is only the prerequisite, the prerequisite course and its real range are recorded instead, such as course 3, lessons 1 to 20.
_Note_: the API keeps the furthest copy of a session: a later send of the same session replaces an earlier one that is less far along, and a completed session is never changed. The frontend therefore also sends mid-quiz progress (page hidden, quiz left) and re-sends as the student goes on.

**Quiz Source**:
Where a quiz's Examples come from: `official` (an Official Quiz), `custom` (a Custom Quiz, which includes the Limited Student's lesson-range audio quiz), or `myFlashcards` (a My Flashcards Quiz).

**Quiz Format**:
How a quiz is presented: `text` (a Text Quiz) or `audio` (an Audio Quiz).

**Audio Mode**:
Whether an audio quiz is `listening` (a Listening Quiz) or `speaking` (a Speaking Quiz). Recorded only for audio quizzes.

**Review Mode**:
How a quiz is reviewed: `regular` (flip through the cards) or `srs` (an SRS Quiz, where each card is rated Easy or Hard). Only a My Flashcards text quiz can be `srs`.

**Targeting**:
Whether a quiz was narrowed to chosen skill tags: `targeted` when at least one skill tag was used, otherwise `untargeted`.

**Quiz Preset**:
A named set of skill tags the Custom Quiz and My Flashcards filters offer in one choice, such as one that targets a common problem area. A session records the preset only when one was chosen; "None" is not a preset.

## Coaching

**SrCourse**:
A coaching membership tier, stating how many Private Calls and Group Calls a Coaching Student gets each week; occasionally a special student-type course. Unrelated to the curriculum Course.
_Avoid_: course (unqualified), coaching course
_Schema_: `sr-course`

**SrLesson**:
A stopgap coaching lesson that maps a Weekly Record onto a range of five curriculum Lessons, one per weekday. Due to be replaced.
_Avoid_: lesson (unqualified)
_Schema_: `sr-lesson`

**Membership**:
A Coaching Student's enrollment in an SrCourse for a date range, with a Primary Coach. Can be put on hold.
_Avoid_: subscription
_Schema_: `membership`

**Bundle Credits**:
Add-on coaching sessions a Coaching Student buys for extra practice beyond their Membership. They belong to the student rather than the Membership and expire after six months, so they survive a change of SrCourse.
_Schema_: `bundle-credits`

**Weekly Record**:
The main record of a Coaching Student's progress for one week of their Membership, generated each week for each of a Coach's students. Holds the week's SrLesson, Assignments, Private Calls, and Group Call attendance.
_Avoid_: week (the code's name, `Week`)
_Schema_: `week`

**Hold Week**:
A Weekly Record for a paused week that does not count toward the Membership.

**Incomplete Week**:
A Weekly Record the Coach has not finished filling in.

**Assignment**:
Homework recorded on a Weekly Record and graded by a Homework Corrector.
_Schema_: `assignment`

**Assign an Example**:
To give an Example to a Student as a Flashcard, or add it to an Official Quiz, through the Example Assigner.
_Avoid_: assignment (reserved for homework)

**Private Call**:
A one-on-one call between a Coach and a Coaching Student, recorded on a Weekly Record.
_Schema_: `privateCall`

**Strategy Call**:
A Private Call with someone other than the student's Primary Coach, to assess how the student is progressing and decide the best next steps. May not belong to a Weekly Record.

**Group Call**:
A coaching session one Coach runs for several Coaching Students, with attendance recorded on each attendee's Weekly Record.
_Avoid_: group session (the code's name, `GroupSession`)
_Schema_: `groupCall`

**Leads to Re-engage**:
Coaching Students who have gone inactive or quiet, grouped by Coach, for follow-up.
_Schema_: `coach`

**Lapsed Long-Term Coaching Student**:
A Coaching Student who had regular or premier coaching for at least nine months and has had no active Membership for at least nine months. The Admin Dashboard lists them with the coach they last had and their previous Memberships, and can search that list by name or email, filter it by coach or any combination of membership types, and sort it by coach, membership type, or most recent membership. Filters choose which students appear; each student still shows every previous Membership.
_Schema_: `coach`

**Black Friday Student**:
A Coaching Student on the Black Friday promo list, which included six free months of Conversation Group access. The Admin Dashboard lists them with their current lesson, and an admin ticks by hand whether they have started Conversation Groups and sets the date they started. The date only applies while the box is ticked. The list is loaded once by the backend and is unrelated to Memberships.
_Schema_: `coach`

**Coach Capacity**:
An Admin Dashboard report with one row per Coach, comparing the hours a Coach has committed with the hours they want. It is reported for two time frames, today and two weeks out. **Coaching Hours** are Private Call hours, Admin Time and weekly group sessions (each counts as one hour). **Committed Hours** are Coaching Hours plus the Coach's projects, internal time and team meeting hours. **Booked %** is Committed Hours as a share of Desired Hours, and is empty when Desired Hours is empty or 0. Admins edit the settings in the report's cells.
_Code_: `src/hexagon/domain/functions/coachCapacity.ts`

## Tools

**Flashcard Finder**:
Where Students browse Examples by filter and collect them.

**My Flashcards**:
Where Students quiz themselves on their owned Flashcards.

**Flashcard Manager**:
Where Students review and remove their owned Flashcards.

**Official Quizzes**:
Where learners pick an Official Quiz for a Course.

**Get Help**:
Student help pages, including **Vocab Lookup** for looking up a Vocabulary item.

**FrequenSay**:
A Coach tool that finds the words in a pasted text a student has not learned by a given Lesson, by comparing against their Known Spellings.

**Coaching Dashboard**:
A Coach's home screen, showing their Incomplete Weeks and recent Private Calls, Group Calls, and Assignments.

**Weekly Records**:
The screen where Coaches fill in Weekly Records.

**Student Drill Down**:
Where a Coach can find any Coaching Student and view all of their Memberships and Weekly Records.
_Avoid_: Student Details

**Example Manager**:
Admin tools for creating, editing, and searching Examples, including the **Example Assigner** for assigning Examples.

**Admin Dashboard**:
Admin-only reports, such as Leads to Re-engage and Lapsed Long-Term Coaching Students.

**Database Tables**:
Admin-only screens for editing raw records such as Courses, Lessons, and Quiz Groups.

**PMF survey**:
A short feedback survey, offered as a popup to Students using their own account. It is not shown again within 60 days of the last contact, and otherwise appears on a one-in-30 chance each time it is checked.
_Code_: `src/hexagon/domain/functions/canShowPMFSurvey.ts`

**UI version**:
A retired term. The student interface used to switch between a v1 and a v2 look by user. v2 is now the only UI and the switch is gone, so do not add a new one. New student styles are CSS Modules, as described in `src/hexagon/interface/styles/README.md`. No code uses the term any more.
