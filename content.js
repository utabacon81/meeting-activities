/*
  Meeting Activities: weekly content.
  This is the only file the weekly update changes. Words are written in CAPITALS.
  Sources: wol.jw.org meeting schedule (titles, scripture references and song numbers only).
*/
window.MEETING_CONTENT = {
  updated: '2026-12-01',
  // Words heard in nearly every meeting. Used on every bingo card and for Count the Word.
  core: ['JEHOVAH', 'JESUS', 'BIBLE', 'SCRIPTURE', 'PRAY', 'LOVE', 'HEART', 'KINGDOM', 'HAPPY'],
  common: ['JEHOVAH', 'JESUS', 'BIBLE', 'GOD', 'KINGDOM', 'LOVE', 'PRAYER', 'SCRIPTURE', 'BROTHERS', 'FATHER', 'PARADISE', 'HEART', 'CHRIST', 'FAITH'],
  // Count the Word: how many times a word is likely to be heard in one talk. Words not listed default to 2.
  commonGoals: { JEHOVAH: 5, JESUS: 4, GOD: 3, BIBLE: 3, LOVE: 3, KINGDOM: 2, PRAYER: 2, SCRIPTURE: 2, BROTHERS: 2, FATHER: 2, PARADISE: 2, HEART: 2, CHRIST: 2, FAITH: 2 },
  general: ['SONG', 'FAMILY', 'FRIENDS', 'KING', 'PARADISE', 'WORLD', 'CHILD', 'SUN', 'STAR', 'TALK', 'HELP', 'FATHER'],
  meetings: [
    {
      id: 'mw-2026-11-30', kind: 'midweek', label: 'Midweek', dates: 'Nov 30 - Dec 6',
      title: 'Life and Ministry Meeting', reading: 'Ezekiel 1-2', songs: [65, 63, 134],
      words: ['EZEKIEL', 'CHARIOT', 'WHEEL', 'RAINBOW', 'EYE', 'LION', 'EAGLE', 'ANGEL', 'SCROLL', 'THORNS', 'KINGDOM', 'JEPHTHAH', 'DAUGHTER', 'PROMISE', 'BRAVE'],
      count: ['CHARIOT', 'EZEKIEL', 'JEPHTHAH', 'PROMISE', 'SCROLL'],
      goals: { CHARIOT: 4, EZEKIEL: 3, JEPHTHAH: 3, PROMISE: 2, SCROLL: 1 },
      parts: [
        { section: 'Treasures From God’s Word', title: 'Keep Pace With Jehovah’s Celestial Chariot', time: '10 min', scriptures: ['Ezekiel 1:16-18', 'Ezekiel 1:20, 26-28'],
          kid: 'Ezekiel sees Jehovah’s giant heavenly chariot', words: ['EZEKIEL', 'CHARIOT', 'WHEEL', 'EYE', 'THRONE', 'RAINBOW', 'CLOUD', 'FIRE'] },
        { section: 'Treasures From God’s Word', title: 'Spiritual Gems', time: '10 min', scriptures: ['Ezekiel 1:6, 10'],
          kid: 'Angels with four faces and wings', words: ['ANGEL', 'FACE', 'FOUR', 'LION', 'BULL', 'EAGLE', 'WINGS', 'GEMS'] },
        { section: 'Treasures From God’s Word', title: 'Bible Reading', time: '4 min', scriptures: ['Ezekiel 2:1-10'],
          kid: 'God sends Ezekiel with a scroll', words: ['EZEKIEL', 'STAND', 'ISRAEL', 'LISTEN', 'THORNS', 'SCORPION', 'HAND', 'SCROLL'] },
        { section: 'Apply Yourself to the Field Ministry', title: 'Starting a Conversation', time: '3 min', scriptures: [],
          kid: 'Offering a Bible study at the door', words: ['DOOR', 'HOUSE', 'HELLO', 'SMILE', 'BIBLE', 'STUDY', 'KIND', 'TALK'] },
        { section: 'Apply Yourself to the Field Ministry', title: 'Making Disciples', time: '5 min', scriptures: [],
          kid: 'Helping a student whose family is upset', words: ['STUDENT', 'FAMILY', 'BIBLE', 'STUDY', 'BRAVE', 'HELP', 'FRIEND', 'LOVE'] },
        { section: 'Apply Yourself to the Field Ministry', title: 'Talk', time: '4 min', scriptures: [],
          kid: 'God’s Kingdom will rule the whole world', words: ['KINGDOM', 'KING', 'CROWN', 'RULE', 'WORLD', 'PEACE', 'PARADISE', 'FUTURE'] },
        { section: 'Living as Christians', title: 'Local Needs', time: '15 min', scriptures: [],
          kid: 'News for our own congregation', words: ['BROTHERS', 'SISTERS', 'ELDER', 'MEETING', 'HELP', 'LISTEN', 'FAMILY', 'FRIENDS'] },
        { section: 'Living as Christians', title: 'Congregation Bible Study', time: '30 min', scriptures: [],
          kid: 'Jephthah and his daughter keep a promise', words: ['JEPHTHAH', 'DAUGHTER', 'PROMISE', 'VOW', 'GILEAD', 'DANCE', 'BRAVE', 'ISRAEL'] }
      ]
    },
    {
      id: 'we-2026-12-06', kind: 'weekend', label: 'Weekend', dates: 'Dec 5-6',
      title: 'Public Talk and Watchtower Study', reading: '', songs: [22, 124],
      words: ['WORLD', 'GUARD', 'SATAN', 'JOSEPH', 'HEART', 'ONLINE', 'WORDS', 'SAY NO', 'BIBLE', 'KINGDOM', 'PARADISE', 'PEACE', 'FAMILY', 'LISTEN', 'FUTURE'],
      count: ['WORLD', 'GUARD', 'SATAN', 'JOSEPH'],
      goals: { WORLD: 4, GUARD: 2, SATAN: 2, JOSEPH: 1 },
      parts: [
        { section: 'Public Talk', title: 'Public Bible Talk', time: '30 min', scriptures: [],
          kid: 'Listen to the speaker', words: ['BIBLE', 'KINGDOM', 'PARADISE', 'WORLD', 'FAMILY', 'LISTEN', 'FUTURE', 'PEACE'] },
        { section: 'Watchtower Study', title: 'Guard Against “the Spirit of the World”', time: '60 min', scriptures: ['1 John 2:16'],
          kid: 'Saying no to bad things in the world', words: ['WORLD', 'GUARD', 'SATAN', 'SAY NO', 'JOSEPH', 'HEART', 'ONLINE', 'WORDS'],
          points: ['What Is “the Spirit of the World”?', 'Shun Unwholesome Speech', 'Reject Immoral Conduct', 'Avoid Online Dangers', 'You Can Succeed!'] }
      ]
    },
    {
      id: 'ca-2026-2027', kind: 'assembly', label: 'Circuit Assembly', dates: '2026-2027',
      title: '“Happy Is the One Trusting in Jehovah”', reading: 'Proverbs 16:20', songs: [31, 57, 29, 8, 135, 54],
      words: ['TRUST', 'BARAK', 'DANIEL', 'LION', 'FIRE', 'KING', 'BAPTISM', 'WATER', 'HAPPY', 'SONG', 'WISDOM', 'FAMILY'],
      count: ['TRUST', 'HAPPY'],
      goals: { TRUST: 4, HAPPY: 3 },
      parts: [
        { section: 'Morning', title: 'Why “Trust in Jehovah With All Your Heart”?', scriptures: ['Proverbs 3:5'], kid: 'Trust Jehovah with all your heart', words: ['HEART', 'WISDOM', 'FATHER', 'FRIENDS', 'HELP', 'PATH', 'FAMILY', 'STRONG'] },
        { section: 'Symposium', title: 'Imitate Those Who Trusted in Jehovah: Barak', scriptures: ['Judges 4, 5'], kid: 'Barak and the big storm', words: ['MOUNTAIN', 'STORM', 'WATER', 'SWORD', 'CHARIOT', 'WOMAN', 'STAR', 'STRONG'] },
        { section: 'Symposium', title: 'Imitate Those Who Trusted in Jehovah: The Shunammite Woman', scriptures: ['2 Kings 4'], kid: 'A room on the roof for Elisha', words: ['HOUSE', 'BED', 'WOMAN', 'PROPHET', 'BABY', 'FOOD', 'HELP', 'FAMILY'] },
        { section: 'Symposium', title: 'Imitate Those Who Trusted in Jehovah: Daniel, Hananiah, Mishael, and Azariah', scriptures: ['Daniel 3', 'Daniel 6'], kid: 'Daniel, the lions and the fire', words: ['LION', 'FIRE', 'KING', 'STATUE', 'ANGEL', 'FOOD', 'FRIENDS', 'STRONG'] },
        { section: 'Morning', title: 'Help Others Trust in the “Living and True God”', scriptures: [], kid: 'Telling others about Jehovah', words: ['DOOR', 'WORLD', 'FRIENDS', 'HELP', 'TALK', 'WATCHTOWER', 'FAMILY', 'PARADISE'] },
        { section: 'Morning', title: 'Baptism: “Your Father Who Looks On in Secret Will Repay You”', scriptures: ['Matthew 6:4'], kid: 'Watch people get baptized', words: ['BAPTISM', 'WATER', 'FATHER', 'EYE', 'GIFT', 'FAMILY', 'SONG', 'FRIENDS'] },
        { section: 'Afternoon', title: 'Public Bible Discourse: Whom Can You Really Trust?', scriptures: [], kid: 'Who can we trust?', words: ['FRIENDS', 'FAMILY', 'KING', 'WORLD', 'PARADISE', 'MONEY', 'STAR', 'HELP'] },
        { section: 'Afternoon', title: 'Summary of The Watchtower', scriptures: [], kid: 'Listening to the Watchtower', words: ['WATCHTOWER', 'FAMILY', 'FRIENDS', 'PARADISE', 'KING', 'WORLD', 'HELP', 'STAR'] },
        { section: 'Symposium', title: 'Trust in Jehovah’s Wisdom: When Guiding Your Children', scriptures: [], kid: 'Moms and dads teaching kids', words: ['CHILD', 'FATHER', 'WOMAN', 'FAMILY', 'HOUSE', 'PLAY', 'HELP', 'WISDOM'] },
        { section: 'Symposium', title: 'Trust in Jehovah’s Wisdom: When Planning Your Future', scriptures: [], kid: 'Plans for when you grow up', words: ['PATH', 'PARADISE', 'MONEY', 'WORK', 'GOAL', 'WORLD', 'WISDOM', 'STAR'] },
        { section: 'Symposium', title: 'Trust in Jehovah’s Wisdom: When Facing Temptation', scriptures: [], kid: 'Saying no to bad things', words: ['SAY NO', 'FRIENDS', 'WISDOM', 'EYE', 'PATH', 'STRONG', 'HELP', 'FAMILY'] },
        { section: 'Afternoon', title: '“Happy Is the One Trusting in Jehovah”', scriptures: ['Proverbs 16:20'], kid: 'The last talk of the day', words: ['SUN', 'PARADISE', 'STAR', 'FAMILY', 'FRIENDS', 'SONG', 'WORLD', 'KING'] }
      ]
    },
    {
      id: 'general', kind: 'general', label: 'Any meeting', dates: '',
      title: 'Words you hear at every meeting', reading: '', songs: [],
      words: ['JEHOVAH', 'JESUS', 'BIBLE', 'LOVE', 'PRAY', 'SONG', 'FAMILY', 'FRIENDS', 'KINGDOM', 'PARADISE', 'HEART', 'HAPPY'],
      count: [],
      parts: [
        { section: '', title: 'Any talk', scriptures: [], kid: 'Words you hear all day long', words: ['SONG', 'FAMILY', 'FRIENDS', 'KING', 'PARADISE', 'WORLD', 'CHILD', 'SUN', 'STAR', 'TALK', 'HELP', 'FATHER'] }
      ]
    }
  ]
};
