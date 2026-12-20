# QLearn Quest · Student experience and debugging review

Reviewed the static app at Git revision `c949344` and tested the repairs on `quest-debug`. This review covers the Year 7 pathways, simulator, progress, rewards, feedback, accessibility and classroom use. No private school account or real student data was used.

## Recommendation

Prioritise **accepting valid routes to the same goal**. The app is strongest when it lets a student practise a task in a familiar environment. The biggest remaining risk is teaching that there is only one correct sequence of clicks.

For example, a student can get to an assignment from a course menu, a dashboard task or a calendar event. In `app.js`, `act()` compares each click with a single expected key. One special case accepts a Science dashboard shortcut in a challenge. Other valid routes can produce the same red retry cue as a genuinely incorrect action. This is especially confusing when a student is already following a route taught in another lesson.

Keep exact steps in demonstrations. In challenges, first pilot a goal that accepts opening the correct assignment from any of the three routes. Keep explicit checks for the course, assignment, file, submission and receipt. Give neutral feedback for harmless exploration. A student who opens the correct assignment should be able to continue without a penalty. A student who attaches a file and leaves without submitting should still have an unfinished task.

## Repaired on this branch

| Priority | Reproduction and impact | Change and verification |
|---|---|---|
| High | Open two tabs. Complete skill 1 in one and start it in the older tab. The older tab replaced the completed save with empty progress. | Compare the current stored value with the last value read or written before saving. An outdated tab warns the learner, stops writing and offers to load the saved progress. Verified the first reward survived. |
| High | A saved theme or purchase outside the shop range could leave a blank screen. Invalid retry indices could break a later challenge. | Restore recognised fields, validate indices against each lesson variant and preserve valid completions. Unreadable JSON remains untouched until a confirmed reset. Verified recovery, legacy partial XP and existing purchases. |
| High | Leave the timed maths quiz, let the deadline pass and reopen it. The old screen offered Resume Quiz. A late edit could also arrive between timer updates. | Check the original deadline when returning, editing and submitting. Finalise with the answers already recorded. Verified both a saved answer and a late answer using a simulated elapsed time. |
| High | Sticky submission controls extended below the practice area. On an intermediate width, file selection could also end up partly outside the visible area. | Keep the footer inside the viewport and centre the highlighted target in the available space. Rechecked all 212 guided targets at three widths. |
| Medium | Open saved notes, comments or a draft and save again without typing. Existing content could disappear or trigger validation. | Distinguish unchanged fields from intentionally cleared ones. Verified notes, Word and text entry. |
| Medium | Filter the Sent folder until its selected message disappears. Archive and Trash could still act on the hidden message. | Disable message actions while the selected message is hidden and reapply the filter after redraws. Verified hiding, leaving, returning and clearing search. |
| Medium | Press Escape after opening card options in skill 4. The expected colour or move button disappeared and reopening could be counted as a mistake. | Recover the panel context when reopening or requesting help. Tested closing the menu twice and finishing the task. Hints can also restore hidden file, calendar and course controls. |
| Medium | Term graphics and notebook controls lacked accessible names. The file name field had no programmatic label. Some course colours, Marks links and locked cards failed automated checks. | Added labels, used the locked cards’ visible text as their names and adjusted contrast. Rechecked with axe-core. |
| Medium | Reading aloud could continue after leaving the reader. | Cancel speech when leaving the reader or switching practice contexts. Actual voice quality and availability still depend on the device. |

## Classroom priorities after the fixes

| Order | Suggested change | How to know it works | Effort |
|---|---|---|---|
| 1 | Pilot the assignment challenge described above. Record the goal achieved, the assistance used and whether the learner verified the receipt. | Three valid routes pass. The wrong course, wrong version and attachment without submission fail. Replays award no duplicate XP. | Medium |
| 2 | Make the start page resume the exact unfinished step. Store only lesson version, variant, step and help state. Reconstruct the screen with fictional examples using the existing retry mechanism. | Close and reopen midway through an activity. The next action is correct, help remains recorded, and no written responses appear in storage. | Medium |
| 3 | Offer a printable progress summary with separate columns for independent skills, supported practice and retries. Make it opt-in and omit names and message content by default. | A teacher can identify which skills need reteaching without comparing coin balances or collecting accounts. | Small |
| 4 | Improve the hand-in and feedback loop. Show the submitted filename, attempt time and a direct link back to the same receipt. Make missing, submitted and marked states consistent in To Do and Marks. | A learner can tell which version was received and find feedback without using a hint. Use an anonymised student Marks screenshot to verify the layout. | Medium |
| 5 | Have a small Year 7 group try the app without verbal guidance. Include keyboard-only use, 200% zoom and a school-managed device. | Observe whether learners can find a class, submit a file and locate feedback. Track the first point of confusion and repeat the same tasks after changes. | Small |
| 6 | Separate data used by the sample school from course-specific UI rules. Replace hard-coded Maths and Science indices with stable course IDs and capabilities. | Reorder courses in a test fixture without changing the timed quiz, deadline, subject menu or progress. This also prepares the code for a future teacher pathway. | Larger |

### Rewards need a classroom decision

A direct independent completion pays 100 XP. Supported practice followed by independent completion pays 125 XP in total. Both learners demonstrate the same final skill. Keep independent completion as the mastery indicator and present XP as practice effort. A leaderboard based on XP would favour the supported route. The current scoring rules are preserved.

### Engineering priorities

- Run the nine browser scripts on proposed changes before publishing. Run timing-sensitive audio and animation checks separately from heavy layout checks. A previous parallel run missed a short-lived popup.
- Split simulator state changes from rendering gradually. The current redraw replaces the whole simulator after many clicks. Preserve search, focus, scroll position and text selection as explicit regression cases when changing a screen.
- Add a version to saved checkpoints before reordering lesson steps. An index that is valid after a curriculum update can point to a different action.
- Keep the practice school fictional. Add a visible shared-device reminder before persistent progress is used across classes. Browser storage is shared by users of the same browser profile.

## Verification and limits

All nine browser scripts passed locally in Chromium. The journey suite exercised 30 skills in both variants, the knowledge checks and rewards. The scoring suite reconstructed 212 retry steps. The feedback suite checked 455 correct and 470 incorrect actions. Additional suites covered recovery, sequential unlocks, student and instructor screens, interrupted sessions and responsive layout.

The layout test measured 212 guided action targets at 390, 768 and 1366 CSS pixels wide, all at 800 pixels high. The optional axe-core 4.14.1 scan returned no violations under the selected WCAG 2.0 and 2.1 A/AA tags across 41 sampled states. This is not an accessibility certification. Geometry checks cannot establish whether every control is easy to operate.

Remaining limits include manual screen-reader testing, Safari and Firefox, real managed school hardware, exact student Marks layout and classroom learning outcomes. The stale-tab check detects changes before a write. It does not merge work from multiple tabs or provide transactional locking. Quiz records and written work still live in memory and are lost on a full reload. The fixes have not been deployed to GitHub Pages.
