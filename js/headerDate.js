import { useEffect, useId, useReducer } from 'react';

/*
* The day the user is looking at, shared by all the screens.
*/
class HeaderDate {
    constructor() {
        this.date = new Date();
        this.changeCallbacks = {};
    }

    getDate = () => this.date;

    setDate = (date) => {
        this.date = date;
        for (const id in this.changeCallbacks) {
            this.changeCallbacks[id]();
        }
    };

    addChangeCallback = (id, callback) => {
        this.changeCallbacks[id] = callback;
    };

    removeChangeCallback = (id) => {
        delete this.changeCallbacks[id];
    };
}

const headerDate = new HeaderDate();

/* The selected day. The component is drawn again when it changes. */
export function useSelectedDate() {
    const id = useId();
    const refresh = useReducer((n) => n + 1, 0)[1];

    useEffect(() => {
        headerDate.addChangeCallback(id, refresh);
        return () => headerDate.removeChangeCallback(id);
    }, [id, refresh]);

    return headerDate.getDate();
}

export default headerDate;
