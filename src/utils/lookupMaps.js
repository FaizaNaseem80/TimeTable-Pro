export const createLookupMaps = (data, key = "id") => {
    const map = {};

    data.forEach(item => {
        map[item[key]] = item;
    });

    return map;
};