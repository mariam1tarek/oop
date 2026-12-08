interface LibraryItem {
  readonly id: number;
  title: string;
  describe(): string;
}

class Book implements LibraryItem {
  private static nextId = 1;

  readonly id: number;
  private _year = 0;
  private _isBorrowed = false;

  constructor(
    public title: string,
    public author: string,
    year: number,
    public isbn?: string
  ) {
    this.year = year; 
    this.id = Book.nextId++; 
  }

  get year(): number {
    return this._year;
  }

  set year(value: number) {
    const currentYear = new Date().getFullYear();
    if (value > currentYear || value < 1450) {
      throw new Error(`Invalid year: ${value}`);
    }
    this._year = value;
  }

  get isAvailable(): boolean {
    return !this._isBorrowed;
  }

  markBorrowed(): void {
    if (this._isBorrowed) {
      throw new Error(`"${this.title}" is already borrowed`);
    }
    this._isBorrowed = true;
  }

  markReturned(): void {
    if (!this._isBorrowed) {
      throw new Error(`"${this.title}" is not borrowed`);
    }
    this._isBorrowed = false;
  }

  describe(): string {
    const status = this.isAvailable ? "available" : "borrowed";
    return `#${this.id} ${this.title} by ${this.author} (${this._year}) - ${status}`;
  }

  static getTotalBooks(): number {
    return Book.nextId - 1;
  }
}

class Member {
  static readonly MAX_BOOKS = 3;
  private borrowed: Book[] = [];

  constructor(public readonly memberId: number, public name: string) {}

  get borrowedCount(): number {
    return this.borrowed.length;
  }

  borrow(book: Book): void {
    if (this.borrowed.length >= Member.MAX_BOOKS) {
      throw new Error(
        `${this.name} cannot borrow more than ${Member.MAX_BOOKS} books`
      );
    }
    book.markBorrowed();
    this.borrowed.push(book);
  }

  giveBack(book: Book): void {
    if (!this.borrowed.includes(book)) {
      throw new Error(`${this.name} did not borrow "${book.title}"`);
    }
    book.markReturned();
    this.borrowed = this.borrowed.filter((b) => b !== book);
  }
}

class Library {
  private books: Book[] = [];
  private members: Member[] = [];

  addBook(book: Book): void {
    this.books.push(book);
  }

  addMember(member: Member): void {
    this.members.push(member);
  }

  borrowBook(memberId: number, bookId: number): void {
    const member = this.findMember(memberId);
    const book = this.findBook(bookId);
    member.borrow(book);
    console.log(`${member.name} borrowed "${book.title}"`);
  }

  returnBook(memberId: number, bookId: number): void {
    const member = this.findMember(memberId);
    const book = this.findBook(bookId);
    member.giveBack(book);
    console.log(`${member.name} returned "${book.title}"`);
  }

  listAvailable(): Book[] {
    return this.books.filter((b) => b.isAvailable);
  }

  private findMember(id: number): Member {
    const member = this.members.find((m) => m.memberId === id);
    if (!member) throw new Error(`Member ${id} not found`);
    return member;
  }

  private findBook(id: number): Book {
    const book = this.books.find((b) => b.id === id);
    if (!book) throw new Error(`Book ${id} not found`);
    return book;
  }
}

const library = new Library();

const b1 = new Book("Clean Code", "Robert Martin", 2008);
const b2 = new Book("The Pragmatic Programmer", "Andrew Hunt", 1999);
const b3 = new Book("Refactoring", "Martin Fowler", 1999);
const b4 = new Book("Design Patterns", "Erich Gamma", 1994);

[b1, b2, b3, b4].forEach((b) => library.addBook(b));

const ahmed = new Member(1, "Ahmed");
const sara = new Member(2, "Sara");
library.addMember(ahmed);
library.addMember(sara);

console.log(b1.describe());

function run(action: () => void): void {
  try {
    action();
  } catch (e) {
    if (e instanceof Error) console.log(`Error: ${e.message}`);
  }
}

run(() => library.borrowBook(1, 1));
run(() => library.borrowBook(1, 2));
run(() => library.borrowBook(1, 3));
run(() => library.borrowBook(1, 4)); 
run(() => library.returnBook(1, 1));


run(() => new Book("Future Book", "Nobody", 3000));

console.log(`Available books: ${library.listAvailable().length}`);
console.log(`Total books created: ${Book.getTotalBooks()}`);