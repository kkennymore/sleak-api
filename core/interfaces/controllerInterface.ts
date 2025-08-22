interface RegisterTransactionPayload {
  table: string;
  data: Record<string, any>;
}

interface User {
  userId: string;
  userEmail: string;
  userAccountType: string;
  [key: string]: any;
}
