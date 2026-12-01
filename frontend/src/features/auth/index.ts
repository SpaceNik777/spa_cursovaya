// Публичный «фасад» фичи auth: наружу отдаём только то, что нужно
// другим модулям. Они импортируют из '@features/auth' и не зависят
// от внутренних путей файла.
export {
  default as authReducer,
  userLoggedIn,
  userUpdated,
  userLoggedOut,
} from './model/slice';
export {
  authApi,
  useLoginMutation,
  useRegisterMutation,
  useGetMeQuery,
  useUpdateMeMutation,
} from './model/authApi';
export { RequireAuth } from './ui/RequireAuth';
export { RequireRole } from './ui/RequireRole';
export { GuestOnly } from './ui/GuestOnly';
export { SessionInit } from './ui/SessionInit';
