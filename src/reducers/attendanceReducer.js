import { SET_TODAY_STATUS, SET_RECORDS, SET_LOADING } from '../actions/attendanceActions';
import { CLEAR_USER } from '../actions/authActions';

const initState = {
  todayStatus: null,
  records: [],
  loading: false,
};

export default (state = initState, action) => {
  switch (action.type) {
    case SET_TODAY_STATUS:
      return { ...state, todayStatus: action.payload };
    case SET_RECORDS:
      return { ...state, records: action.payload };
    case SET_LOADING:
      return { ...state, loading: action.payload };
    case CLEAR_USER:
      return { ...initState };
    default:
      return state;
  }
};
