/*
  Meeting Activities: weekly content.
  This is the only file the weekly update changes. Words are written in CAPITALS.
  Sources: wol.jw.org meeting schedule (titles, scripture references and song numbers only).
*/
window.MEETING_CONTENT = {
  updated: '2026-12-27',
  // Words heard in nearly every meeting. Used on every bingo card and for Count the Word.
  core: ['JEHOVAH', 'JESUS', 'BIBLE', 'SCRIPTURE', 'PRAY', 'LOVE', 'HEART', 'KINGDOM', 'HAPPY'],
  common: ['JEHOVAH', 'JESUS', 'BIBLE', 'GOD', 'KINGDOM', 'LOVE', 'PRAYER', 'SCRIPTURE', 'BROTHERS', 'FATHER', 'PARADISE', 'HEART', 'CHRIST', 'FAITH'],
  // Count the Word: how many times a word is likely to be heard in one talk. Words not listed default to 2.
  commonGoals: { JEHOVAH: 5, JESUS: 4, GOD: 3, BIBLE: 3, LOVE: 3, KINGDOM: 2, PRAYER: 2, SCRIPTURE: 2, BROTHERS: 2, FATHER: 2, PARADISE: 2, HEART: 2, CHRIST: 2, FAITH: 2 },
  general: ['SONG', 'FAMILY', 'FRIENDS', 'KING', 'PARADISE', 'WORLD', 'CHILD', 'SUN', 'STAR', 'TALK', 'HELP', 'FATHER'],
  meetings: [
    {
      id: 'mw-2026-12-28', kind: 'midweek', label: 'Midweek', dates: 'Dec 28 - Jan 3',
      title: 'Life and Ministry Meeting', reading: 'Ezekiel 9-10', songs: [119, 60, 135],
      words: ['EZEKIEL', 'MARK', 'FOREHEAD', 'JERUSALEM', 'TEMPLE', 'LINEN', 'SAVE', 'VIDEO', 'TIMOTHY', 'CREATION', 'DAVID', 'GOLIATH', 'GIANT', 'SLING', 'LION'],
      count: ['DAVID', 'MARK', 'GOLIATH', 'EZEKIEL', 'SAVE'],
      goals: { DAVID: 4, MARK: 3, GOLIATH: 2, EZEKIEL: 2, SAVE: 2 },
      parts: [
        { section: 'Treasures From God’s Word', title: 'Help Others to Survive Armageddon', time: '10 min', scriptures: ['Ezekiel 9:4', 'Ezekiel 9:5, 6'],
          kid: 'A mark saves people who love Jehovah', words: ['EZEKIEL', 'MARK', 'FOREHEAD', 'JERUSALEM', 'CITY', 'SAD', 'SAVE', 'HELP'] },
        { section: 'Treasures From God’s Word', title: 'Spiritual Gems', time: '10 min', scriptures: ['Ezekiel 9:9'],
          kid: 'People thought Jehovah could not see', words: ['ISRAEL', 'JUDAH', 'LAND', 'CITY', 'EYE', 'SEE', 'JEHOVAH', 'GEMS'] },
        { section: 'Treasures From God’s Word', title: 'Bible Reading', time: '4 min', scriptures: ['Ezekiel 9:1-11'],
          kid: 'A man in linen marks foreheads', words: ['EZEKIEL', 'SIX', 'GATE', 'ALTAR', 'LINEN', 'INK', 'MARK', 'TEMPLE'] },
        { section: 'Apply Yourself to the Field Ministry', title: 'Starting a Conversation', time: '3 min', scriptures: [],
          kid: 'Showing a video at the door', words: ['DOOR', 'HOUSE', 'HELLO', 'SMILE', 'VIDEO', 'BIBLE', 'KIND', 'TALK'] },
        { section: 'Apply Yourself to the Field Ministry', title: 'Following Up', time: '4 min', scriptures: [],
          kid: 'Visiting again to answer a question', words: ['DOOR', 'HOUSE', 'QUESTION', 'ANSWER', 'VIDEO', 'BIBLE', 'FRIEND', 'LISTEN'] },
        { section: 'Apply Yourself to the Field Ministry', title: 'Explaining Your Beliefs', time: '5 min', scriptures: [],
          kid: 'Talking about how Jehovah made everything', words: ['CREATION', 'DESIGN', 'VIDEO', 'WORLD', 'SUN', 'TREE', 'FLOWER', 'JEHOVAH'] },
        { section: 'Living as Christians', title: 'Save Yourself and Those Who Listen to You', time: '15 min', scriptures: ['1 Timothy 4:16'],
          kid: 'Teaching others with films and videos', words: ['TIMOTHY', 'TEACH', 'LISTEN', 'SAVE', 'VIDEO', 'PICTURE', 'FILM', 'LETTER'] },
        { section: 'Living as Christians', title: 'Congregation Bible Study', time: '30 min', scriptures: ['1 Samuel 17:1-54'],
          kid: 'David stands up to giant Goliath', words: ['DAVID', 'GOLIATH', 'GIANT', 'SLING', 'STONES', 'SHEEP', 'LION', 'BEAR'] }
      ]
    },
    {
      id: 'we-2027-01-03', kind: 'weekend', label: 'Weekend', dates: 'Jan 2-3',
      title: 'Public Talk and Watchtower Study', reading: '', songs: [162, 94],
      words: ['BIBLE', 'READ', 'DAILY', 'TEXT', 'SCRIPTURE', 'PAUL', 'BEROEA', 'DANIEL', 'JOSHUA', 'PRAY', 'KINGDOM', 'PARADISE', 'FAMILY', 'LISTEN', 'FUTURE'],
      count: ['DAILY', 'TEXT', 'PAUL', 'DANIEL'],
      goals: { DAILY: 4, TEXT: 3, PAUL: 2, DANIEL: 1 },
      parts: [
        { section: 'Public Talk', title: 'Public Bible Talk', time: '30 min', scriptures: [],
          kid: 'Listen to the speaker', words: ['BIBLE', 'KINGDOM', 'PARADISE', 'WORLD', 'FAMILY', 'LISTEN', 'FUTURE', 'PEACE'] },
        { section: 'Watchtower Study', title: 'Examine the Scriptures Daily', time: '60 min', scriptures: ['Acts 17:11'],
          kid: 'Reading the Bible every day', words: ['BIBLE', 'READ', 'DAILY', 'TEXT', 'PAUL', 'BEROEA', 'DANIEL', 'JOSHUA'],
          points: ['A Motivating Bible Example', 'Why Consider Each Day’s Text?', 'How Might You Consider the Text?', 'Help Young Ones Examine the Scriptures Daily'] }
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
