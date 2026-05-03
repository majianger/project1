// 角色模块
const Characters = (() => {
    const characters = [
        {
            id: 'doraemon',
            name: '哆啦A梦',
            icon: '🐱',
            color: 0x1E90FF,
            description: '来自未来的猫型机器人，拥有百宝袋'
        },
        {
            id: 'nobita',
            name: '野比大雄',
            icon: '👦',
            color: 0xFFD700,
            description: '性格胆小但善良的少年'
        },
        {
            id: 'shizuka',
            name: '源静香',
            icon: '👧',
            color: 0xFF69B4,
            description: '聪明善良，喜欢洗澡'
        },
        {
            id: 'suneo',
            name: '骨川小夫',
            icon: '😎',
            color: 0x32CD32,
            description: '家境富裕，喜欢炫耀'
        },
        {
            id: 'gian',
            name: '刚田武',
            icon: '💪',
            color: 0xFF4500,
            description: '体型强壮，唱歌难听'
        },
        {
            id: 'dorami',
            name: '哆啦美',
            icon: '🐶',
            color: 0xFFB6C1,
            description: '哆啦A梦的妹妹，更加聪明能干'
        }
    ];

    let selectedCharacter = characters[0];

    const getAllCharacters = () => {
        return [...characters];
    };

    const getSelectedCharacter = () => {
        return selectedCharacter;
    };

    const selectCharacter = (characterId) => {
        const character = characters.find(c => c.id === characterId);
        if (character) {
            selectedCharacter = character;
            return true;
        }
        return false;
    };

    const getCharacterById = (characterId) => {
        return characters.find(c => c.id === characterId);
    };

    return {
        getAllCharacters,
        getSelectedCharacter,
        selectCharacter,
        getCharacterById
    };
})();
