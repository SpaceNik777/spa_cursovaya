import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@shared/lib/redux';
import { getToken, removeToken } from '@shared/lib/token';
import { baseApi } from '@shared/api/baseApi';
import { userLoggedOut, userUpdated } from '../model/slice';
import { useGetMeQuery } from '../model/authApi';

export const SessionInit = () => {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const hasToken = Boolean(getToken());
  const { data, error } = useGetMeQuery(undefined, { skip: !hasToken });

  useEffect(() => {
    if (!hasToken) {
      return;
    }
    if (data) {
      if (!user || user.id !== data.id) {
        dispatch(userUpdated(data));
      }
    } else if (error) {
      removeToken();
      dispatch(userLoggedOut());
      dispatch(baseApi.util.resetApiState());
    }
  }, [data, error, hasToken, user, dispatch]);

  return null;
};
