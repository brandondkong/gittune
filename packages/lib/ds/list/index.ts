class Node<T> {
    public next: Node<T> | undefined = undefined;
    public prev: Node<T> | undefined = undefined;
    public data: T; 

    constructor(data: T) {
        this.data = data;
    }
}

export default class List<T> {
    public head: Node<T> | undefined = undefined; 
    public tail: Node<T> | undefined = undefined;
    public n: number = 0;

    constructor() {}

    public push(data: T): void {
        const node = new Node(data);
        if (this.tail) {
            this.tail.next = node;
            node.prev = this.tail;
            this.tail = node;
        }
        else {
            this.head = node;
            this.tail = node;
        }
        this.n++;
    }

    public pop(): T | undefined {
        if (!this.tail) {
            return undefined;
        }
        const node = this.tail;
        this.tail = node.prev;
        if (this.head == node) {
            this.head = undefined;
        }
        if (node.prev) {
            node.prev.next = undefined;
        }
        node.prev = undefined;
        this.n--;
        return node.data;
    }

    public size(): number {
        return this.n;
    }

    public forEach(consumer: (data: T, index: number) => void): void {
        let node = this.head;
        let index: number = 0;
        while (node !== undefined) {
            consumer(node.data, index);
            node = node.next;
        }
    }
}
