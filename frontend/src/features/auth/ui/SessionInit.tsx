import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@shared/lib/redux';
import { getToken, removeToken } from '@shared/lib/token';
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
    }
  }, [data, error, hasToken, user, dispatch]);

  return null;
};
