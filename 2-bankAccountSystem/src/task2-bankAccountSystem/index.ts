class InsufficientFundsError extends Error {
  constructor(needed: number, available: number) {
    super(`needed ${fmt(needed)}, available ${fmt(available)}`);
    this.name = "InsufficientFundsError";
  }
}

class InvalidAmountError extends Error {
  constructor(amount: number) {
    super(`amount must be greater than 0 (got ${amount})`);
    this.name = "InvalidAmountError";
  }
}

function fmt(n: number): string {
  return n.toLocaleString("en-US");
}

class BankAccount {
  private static counter = 1001;

  readonly accountNumber: string;
  protected balance: number;
  #pin: string;
  private transactions: string[] = [];

  constructor(public owner: string, initialBalance: number, pin: string) {
    this.accountNumber = "EG-" + BankAccount.counter++;
    this.balance = initialBalance;
    this.#pin = pin;
  }

  verifyPin(pin: string): boolean {
    return this.#pin === pin;
  }

  get history(): readonly string[] {
    return this.transactions;
  }

  getBalance(): number {
    return this.balance;
  }

  deposit(amount: number): void {
    if (amount <= 0) throw new InvalidAmountError(amount);
    this.balance += amount;
    this.log(`deposit ${amount}`);
  }

  withdraw(amount: number, pin: string): void {
    this.checkPin(pin);
    if (amount <= 0) throw new InvalidAmountError(amount);
    if (amount > this.balance) {
      throw new InsufficientFundsError(amount, this.balance);
    }
    this.balance -= amount;
    this.log(`withdraw ${amount}`);
  }

  protected checkPin(pin: string): void {
    if (!this.verifyPin(pin)) throw new Error("Wrong PIN");
  }

  protected log(message: string): void {
    this.transactions.push(message);
  }
}

class SavingsAccount extends BankAccount {
  private withdrawalsThisMonth = 0;

  constructor(
    owner: string,
    initialBalance: number,
    pin: string,
    private interestRate: number
  ) {
    super(owner, initialBalance, pin);
  }

  addMonthlyInterest(): number {
    const interest = (this.balance * this.interestRate) / 12;
    this.balance += interest;
    this.withdrawalsThisMonth = 0; 
    this.log(`interest ${interest}`);
    return interest;
  }

  override withdraw(amount: number, pin: string): void {
    if (this.withdrawalsThisMonth >= 3) {
      throw new Error("Savings account allows only 3 withdrawals per month");
    }
    super.withdraw(amount, pin);
    this.withdrawalsThisMonth++;
  }
}

class CurrentAccount extends BankAccount {
  constructor(
    owner: string,
    initialBalance: number,
    pin: string,
    public overdraftLimit: number
  ) {
    super(owner, initialBalance, pin);
  }

  override withdraw(amount: number, pin: string): void {
    this.checkPin(pin);
    if (amount <= 0) throw new InvalidAmountError(amount);
    const available = this.balance + this.overdraftLimit;
    if (amount > available) {
      throw new InsufficientFundsError(amount, available);
    }
    this.balance -= amount;
    this.log(`withdraw ${amount}`);
  }
}

class Bank {
  private accounts: BankAccount[] = [];

  openAccount(account: BankAccount): void {
    this.accounts.push(account);
  }

  transfer(fromNo: string, toNo: string, amount: number, pin: string): void {
    const from = this.findAccount(fromNo);
    const to = this.findAccount(toNo);
    from.withdraw(amount, pin);
    to.deposit(amount);
    console.log(`Transfer ${fmt(amount)} EGP ${fromNo} -> ${toNo}: done`);
  }

  getTotalDeposits(): number {
    let total = 0;
    for (const account of this.accounts) {
      total += account.getBalance();
    }
    return total;
  }

  private findAccount(accountNo: string): BankAccount {
    const account = this.accounts.find((a) => a.accountNumber === accountNo);
    if (!account) throw new Error(`Account ${accountNo} not found`);
    return account;
  }
}

function handleError(e: unknown): void {
  if (e instanceof InsufficientFundsError) {
    console.log(`InsufficientFunds: ${e.message}`);
  } else if (e instanceof InvalidAmountError) {
    console.log(`InvalidAmount: ${e.message}`);
  } else if (e instanceof Error) {
    console.log(`Error: ${e.message}`);
  } else {
    console.log("Unknown error");
  }
}

const bank = new Bank();
const sara = new SavingsAccount("Sara", 10000, "1234", 0.12);
const omar = new CurrentAccount("Omar", 2000, "4321", 5000);

bank.openAccount(sara);
bank.openAccount(omar);
console.log(`Opened ${sara.accountNumber} for Sara (Savings, 10,000 EGP)`);
console.log(
  `Opened ${omar.accountNumber} for Omar (Current, 2,000 EGP, overdraft 5,000)`
);

try {
  bank.transfer("EG-1001", "EG-1002", 1500, "1234");
} catch (e) {
  handleError(e);
}

try {
  omar.withdraw(6000, "4321");
  console.log(`Omar withdrew 6,000 EGP -> balance ${fmt(omar.getBalance())}`);
} catch (e) {
  handleError(e);
}

try {
  omar.withdraw(4000, "4321"); 
} catch (e) {
  handleError(e);
}

try {
  sara.deposit(-50); 
} catch (e) {
  handleError(e);
}

try {
  sara.withdraw(100, "0000"); 
} catch (e) {
  handleError(e);
}

try {
  const interest = sara.addMonthlyInterest();
  console.log(`Sara monthly interest added: ${fmt(interest)} EGP`);
} catch (e) {
  handleError(e);
}

console.log(`Total in bank: ${fmt(bank.getTotalDeposits())} EGP`);