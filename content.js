/*
  Meeting Activities: weekly content.
  This is the only file the weekly update changes. Words are written in CAPITALS.
  Sources: wol.jw.org meeting schedule (titles, scripture references and song numbers only).
*/
window.MEETING_CONTENT = {
  updated: '2026-11-16',
  // Words heard in nearly every meeting. Used on every bingo card and for Count the Word.
  core: ['JEHOVAH', 'JESUS', 'BIBLE', 'SCRIPTURE', 'PRAY', 'LOVE', 'HEART', 'KINGDOM', 'HAPPY'],
  common: ['JEHOVAH', 'JESUS', 'BIBLE', 'GOD', 'KINGDOM', 'LOVE', 'PRAYER', 'SCRIPTURE', 'BROTHERS', 'FATHER', 'PARADISE', 'HEART', 'CHRIST', 'FAITH'],
  // Count the Word: how many times a word is likely to be heard in one talk. Words not listed default to 2.
  commonGoals: { JEHOVAH: 5, JESUS: 4, GOD: 3, BIBLE: 3, LOVE: 3, KINGDOM: 2, PRAYER: 2, SCRIPTURE: 2, BROTHERS: 2, FATHER: 2, PARADISE: 2, HEART: 2, CHRIST: 2, FAITH: 2 },
  general: ['SONG', 'FAMILY', 'FRIENDS', 'KING', 'PARADISE', 'WORLD', 'CHILD', 'SUN', 'STAR', 'TALK', 'HELP', 'FATHER'],
  meetings: [
    {
      id: 'mw-2026-11-16', kind: 'midweek', label: 'Midweek', dates: 'Nov 16-22',
      title: 'Life and Ministry Meeting', reading: 'Lamentations 1-2', songs: [28, 90, 75],
      words: ['JEREMIAH', 'TEARS', 'PRAY', 'HEART', 'JERUSALEM', 'ISRAEL', 'CLOUD', 'BREAD', 'FIRE', 'SHEEP', 'SHEPHERD', 'VISIT', 'JAEL', 'TENT', 'BRAVE'],
      count: ['JEREMIAH', 'JAEL', 'JERUSALEM', 'TEARS'],
      goals: { JEREMIAH: 3, JAEL: 3, JERUSALEM: 2, TEARS: 2 },
      parts: [
        { section: 'Treasures From God’s Word', title: 'An Understandable Response to a Terrible Loss', time: '10 min', scriptures: ['Lamentations 2:11', 'Lamentations 2:19'],
          kid: 'Jeremiah cried and prayed for his people', words: ['JEREMIAH', 'SAD', 'TEARS', 'EYE', 'PRAY', 'HEART', 'WATER', 'CHILD'] },
        { section: 'Treasures From God’s Word', title: 'Spiritual Gems', time: '10 min', scriptures: ['Lamentations 2:1'],
          kid: 'Israel lost its beauty', words: ['ISRAEL', 'ZION', 'CLOUD', 'HEAVEN', 'EARTH', 'BEAUTY', 'GEMS', 'LEARN'] },
        { section: 'Treasures From God’s Word', title: 'Bible Reading', time: '4 min', scriptures: ['Lamentations 1:8-18'],
          kid: 'Jerusalem is sad and crying', words: ['JERUSALEM', 'JUDAH', 'BREAD', 'FIRE', 'NET', 'HAND', 'TEARS', 'TREASURE'] },
        { section: 'Apply Yourself to the Field Ministry', title: 'Starting a Conversation (demonstrations)', time: '3 min', scriptures: [],
          kid: 'Talking about the Bible to people we meet', words: ['SMILE', 'HELLO', 'BIBLE', 'TALK', 'KIND', 'LISTEN', 'PERSON', 'QUESTION'] },
        { section: 'Apply Yourself to the Field Ministry', title: 'Following Up', time: '4 min', scriptures: [],
          kid: 'Visiting again to study the Bible', words: ['CART', 'BIBLE', 'STUDY', 'VISIT', 'FRIEND', 'LEARN', 'TEACH', 'BOOK'] },
        { section: 'Apply Yourself to the Field Ministry', title: 'What Would You Say?', time: '5 min', scriptures: [],
          kid: 'What to say at the door', words: ['DOOR', 'HOUSE', 'HELLO', 'ANSWER', 'QUESTION', 'BIBLE', 'LISTEN', 'KIND'] },
        { section: 'Living as Christians', title: 'Do Not Forget Our Inactive Brothers and Sisters', time: '15 min', scriptures: ['Galatians 6:10', '1 Peter 5:2'],
          kid: 'Visiting friends who stopped coming', words: ['BROTHERS', 'SISTERS', 'SHEEP', 'SHEPHERD', 'VISIT', 'LOVE', 'HELP', 'GOOD'] },
        { section: 'Living as Christians', title: 'Congregation Bible Study', time: '30 min', scriptures: [],
          kid: 'Brave Jael helps God’s people', words: ['JAEL', 'TENT', 'MILK', 'BRAVE', 'BARAK', 'DEBORAH', 'ARMY', 'BLESSED'] }
      ]
    },
    {
      id: 'we-2026-11-22', kind: 'weekend', label: 'Weekend', dates: 'Nov 21-22',
      title: 'Public Talk and Watchtower Study', reading: '', songs: [84, 57],
      words: ['LANGUAGE', 'NATIONS', 'ZECHARIAH', 'BABEL', 'TOWER', 'WORLD', 'NAME', 'TEN', 'BIBLE', 'KINGDOM', 'PARADISE', 'PEACE', 'FAMILY', 'LISTEN'],
      count: ['LANGUAGE', 'NATIONS', 'ZECHARIAH', 'NAME', 'BABEL'],
      goals: { LANGUAGE: 4, NATIONS: 3, ZECHARIAH: 2, NAME: 2, BABEL: 1 },
      parts: [
        { section: 'Public Talk', title: 'Public Bible Talk', time: '30 min', scriptures: [],
          kid: 'Listen to the speaker', words: ['BIBLE', 'KINGDOM', 'PARADISE', 'WORLD', 'FAMILY', 'LISTEN', 'FUTURE', 'PEACE'] },
        { section: 'Watchtower Study', title: 'Sharing the Good News in “All the Languages of the Nations”', time: '60 min', scriptures: ['Zechariah 8:23'],
          kid: 'Telling people everywhere about Jehovah in their language', words: ['LANGUAGE', 'NATIONS', 'TEN', 'ZECHARIAH', 'BABEL', 'TOWER', 'WORLD', 'NAME'],
          points: ['Reaching “Ten Men Out of All the Languages”', '“Your People Will Offer Themselves Willingly”', 'A Modern-Day Miracle', 'Making Jehovah’s Name Known Among the Nations', 'How Would You Answer?'] }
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
