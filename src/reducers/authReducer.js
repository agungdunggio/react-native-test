import { SET_USER, CLEAR_USER, SET_REMEMBER_ME } from '../actions/authActions';

const initState = {
  user: null,
  rememberMe: false,
  isLoggedIn: false,
};

export default (state = initState, action) => {
  switch (action.type) {
    case SET_USER:
      return { ...state, user: action.payload, isLoggedIn: true };
    case CLEAR_USER:
      return { ...initState };
    case SET_REMEMBER_ME:
      return { ...state, rememberMe: action.payload };
    default:
      return state;
  }
};
