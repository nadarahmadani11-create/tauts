export interface Transaction {
  id2210004: number;
  user_id2210004: number;
  tanggal2210004: string;
  uang2210004: number;
  keterangan2210004: string;
  gambar2210004: string | null;
  status2210004: 'masuk' | 'keluar';
}

export type TransactionFormData = Omit<Transaction, 'id2210004'>;

export interface User {
  id2210004: number;
  username2210004: string;
  email2210004: string;
  password2210004: string;
  nama2210004: string;
}

