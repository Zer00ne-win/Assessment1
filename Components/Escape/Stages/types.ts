export interface Challenge {
  id: string;
  title: string;
  description: string;
  hint: string;
  solution: string;
  validator: (input: string) => boolean;
}
