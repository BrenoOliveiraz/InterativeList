function codeOf(error: unknown): string {
  if (error && typeof error === 'object' && 'code' in error) {
    return String((error as { code: unknown }).code);
  }
  return '';
}

/** Mensagem para erros do Firebase Auth (login, cadastro, redefinição de senha). */
export function authErrorMessage(error: unknown): string {
  switch (codeOf(error)) {
    case 'auth/invalid-email':
      return 'Esse e-mail não parece válido. Confira e tente de novo.';
    case 'auth/missing-email':
      return 'Informe seu e-mail.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
      return 'E-mail ou senha incorretos.';
    case 'auth/too-many-requests':
      return 'Muitas tentativas seguidas. Aguarde alguns minutos e tente de novo.';
    case 'auth/network-request-failed':
      return 'Sem conexão. Verifique a internet e tente de novo.';
    case 'auth/email-already-in-use':
    case 'auth/credential-already-in-use':
      return 'Já existe uma conta com este e-mail. Tente entrar.';
    case 'auth/weak-password':
      return 'A senha precisa ter pelo menos 6 caracteres.';
    case 'auth/requires-recent-login':
      return 'Por segurança, saia, entre de novo na sua conta e repita a ação.';
    case 'auth/operation-not-allowed':
    case 'auth/admin-restricted-operation':
      return 'Esse tipo de acesso não está disponível no momento. Tente criar uma conta ou entrar.';
    default:
      return 'Algo deu errado. Tente de novo em instantes.';
  }
}

/** Mensagem para erros do Firestore (listas, itens, saldo). */
export function dataErrorMessage(error: unknown, fallback = 'Não foi possível salvar. Tente de novo.'): string {
  switch (codeOf(error)) {
    case 'permission-denied':
      return 'Você não tem permissão para alterar esta lista.';
    case 'unavailable':
    case 'deadline-exceeded':
      return 'Sem conexão. Verifique a internet e tente de novo.';
    case 'not-found':
      return 'Esta lista não existe mais.';
    default:
      return fallback;
  }
}

export function isOfflineError(error: unknown): boolean {
  const code = codeOf(error);
  return code === 'unavailable' || code === 'deadline-exceeded';
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}
