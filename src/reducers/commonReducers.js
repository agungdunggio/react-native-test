import { CLEAR_ERROR } from "../actions/commonActions";

const initState = {
    error: null,
};

export default (state = initState, action) => {
    switch (action.type) {
        case CLEAR_ERROR:
            return {
                ...state,
                error: null
            }
    }
    return state;
}
