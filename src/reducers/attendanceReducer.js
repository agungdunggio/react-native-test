import {
  SET_TODAY_STATUS,
  SET_RECORDS,
  SET_LOADING,
  SET_STATUS_LOADING,
  SET_STATUS_ERROR,
  SET_RECORDS_ERROR,
} from '../actions/attendanceActions';
import { CLEAR_USER } from '../actions/authActions';

const initState = {
  todayStatus: null,
  records: [],
  loading: false,
  statusLoading: false,
  statusError: false,
  recordsError: false,
};

export default (state = initState, action) => {
  switch (action.type) {
    case SET_TODAY_STATUS:
      return { ...state, todayStatus: action.payload };
    case SET_RECORDS:
      return { ...state, records: action.payload };
    case SET_LOADING:
      return { ...state, loading: action.payload };
    case SET_STATUS_LOADING:
      return { ...state, statusLoading: action.payload };
    case SET_STATUS_ERROR:
      return { ...state, statusError: action.payload };
    case SET_RECORDS_ERROR:
      return { ...state, recordsError: action.payload };
    case CLEAR_USER:
      return { ...initState };
    default:
      return state;
  }
};
