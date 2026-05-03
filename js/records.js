// 通关记录模块
const Records = (() => {
    const RECORDS_KEY = 'garden_maze_records';

    const getRecords = () => {
        const records = localStorage.getItem(RECORDS_KEY);
        return records ? JSON.parse(records) : [];
    };

    const saveRecords = (records) => {
        localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
    };

    const addRecord = (record) => {
        const records = getRecords();
        records.push(record);
        records.sort((a, b) => a.time - b.time);
        if (records.length > 100) {
            records.splice(100);
        }
        saveRecords(records);
        return true;
    };

    const getSortedRecords = () => {
        const records = getRecords();
        return records.sort((a, b) => a.time - b.time);
    };

    const getPlayerRecords = (username) => {
        const records = getRecords();
        return records.filter(record => record.username === username)
                     .sort((a, b) => a.time - b.time);
    };

    const clearRecords = () => {
        localStorage.removeItem(RECORDS_KEY);
    };

    const formatTime = (seconds) => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return {
        addRecord,
        getSortedRecords,
        getPlayerRecords,
        clearRecords,
        formatTime,
        formatDate
    };
})();
