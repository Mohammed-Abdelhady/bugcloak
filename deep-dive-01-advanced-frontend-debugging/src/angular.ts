import '@angular/compiler';
import { Component, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { Subject, mergeMap, switchMap, of } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { fixed, contacts, title, openChat, result } from './shared.js';

@Component({
  selector: '#app',
  template: ` <nav class="contacts">
      @for (c of contacts; track c[0]) {
        <button [attr.data-chat]="c[0]" (click)="open(c[0])">{{ c[1] }}</button>
      }
      <button data-chat="" (click)="open('')">Close</button>
    </nav>
    <h3 id="who">{{ who() }}</h3>
    <output aria-live="polite">{{ text() }}</output>`,
})
class Inbox {
  contacts = contacts;
  who = signal(title(''));
  text = signal('');
  chats = new Subject<string>();

  constructor() {
    const flatten = fixed ? switchMap : mergeMap;
    this.chats
      .pipe(
        flatten(chat => (chat ? openChat(chat) : of(null))),
        takeUntilDestroyed(),
      )
      .subscribe(data => this.text.set(data ? result(data) : ''));
  }

  open(chat: string) {
    this.who.set(title(chat));
    this.text.set('');
    this.chats.next(chat);
  }
}

bootstrapApplication(Inbox);
