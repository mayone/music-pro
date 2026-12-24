import { bus } from 'data/EventBus'

export class History {
    constructor() {
        this.events = []
        bus.on('history:push', (...args) => this.push(...args))
        bus.on('history:clear', () => this.clear())
    }

    push(event) {
        this.events.push(event)
    }

    pop() {
        return this.events.pop()
    }

    undo() {
        let event = this.pop()
        // Handle 'Single' Events
        if (event && event.type === 'save') {
            return bus.emit('history:pop:' + event.type, event)
        }
        // Otherwise loop through rest of the events until the 'start' tag
        let changed = false
        while (event && event.type !== 'start') {
            bus.emit('history:pop:' + event.type, event)
            changed = true
            event = this.pop()
        }
        return changed
    }

    clear() {
        this.events = []
    }
}
