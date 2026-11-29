# P06-86: the 새내기 가이드's faults from a persona test

Status: ready-for-agent

## What to build

A persona test of the 새내기 가이드 (a first-week freshman on the mock app, 2026-11-30) found these faults. Fix them only. Where the guide sits, how it is found again, and adding an item to 퀘스트 are design decisions still being settled; nothing of them is built here.

1. Android's back button in a guide closes the whole guide. It should go back to the list, as ‹ does, and from the list close it.
2. A guide's 길찾기 draws the everyday map's walking route, which stays on the everyday map after the guide closes. Every way out of a guide (✕, ‹, the back button, giving way to a card or the Assistant) takes off the route it drew. A route drawn outside a guide stays.
3. A guide draws a straight line from the User to the step's place as their way. There is no straight leg from the User: the place's pin stands alone until 길찾기 draws the walking route. The dashed links between a guide's own numbered steps stay, since they show the order of the steps, not a walk.
4. Layout:
   - The category tabs cut "문화·여가" at the right edge with nothing to say the row scrolls. The shared tab row (`ChipRow`) fades its right edge while more tabs lie past it.
   - A step named after its place says the name twice ("분실물센터 / 분실물센터"). It is said once.
   - A place's facts are outlined pills of uneven width. They become cells of one width, up to three in a row and two to a row past that.
   - The 관정 card's fact "SNU Now 어시스턴트" reads "AI", the app's own word on screens.

Left as is: 공부·학사 holds one item (merging categories is a content decision).

Checked and not a fault: the persona was not offered the map's pill because the test left 학번 unset. A freshman with this year's 학번 is offered it, by the server and the mock alike.

## Acceptance criteria

- [ ] Back in a guide shows the list on the quest's category; Back again closes the list.
- [ ] After 길찾기 in a guide, ✕, Back and ‹ each leave no walking route on the map.
- [ ] A one-step guide draws no line.
- [ ] The tab row fades its right edge only while more tabs lie past it.
- [ ] A step named after its place shows the name once; facts are equal cells; 관정 says "AI".
- [ ] Each fault has a test that fails before its fix.
