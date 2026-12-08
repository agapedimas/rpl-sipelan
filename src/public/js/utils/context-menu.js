function showContextMenu(items, element, event) {
    if (Array.isArray(items) === false)
        throw new Error("Please provide Items in array.");
    
    if (event == null)
        throw new Error("Please provide Event.");

    items = items.map(function(item) {
        const newItem = {
            Title: item.title,
            Icon: item.icon,
            Show: item.isHidden != true,
            Type: item.type,
            Action: item.onclick
        };
        return newItem;
    });

    Components.ContextMenu.Open(items, element, event);
}