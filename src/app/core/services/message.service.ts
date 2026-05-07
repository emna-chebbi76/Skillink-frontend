import { Injectable, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  BehaviorSubject, Observable, interval, Subscription,
  switchMap, tap, catchError, of, forkJoin
} from 'rxjs';
import { map } from 'rxjs/operators';
import { ChatMessage, Conversation } from '../models/message.model';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';

export interface AppNotification {
  id?: string;
  userId: any;
  text: string;
  time: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read?: boolean;
}

@Injectable({ providedIn: 'root' })
export class MessageService implements OnDestroy {

  private readonly API = environment.apiUrl;
  private readonly POLL_INTERVAL = 2000;

  private _messages$ = new BehaviorSubject<ChatMessage[]>([]);
  public messages$ = this._messages$.asObservable();

  private _conversations$ = new BehaviorSubject<Conversation[]>([]);
  public conversations$ = this._conversations$.asObservable();

  private _notifications$ = new BehaviorSubject<AppNotification[]>([]);
  public notifications$ = this._notifications$.asObservable();

  private pollSub!: Subscription;
  private authSub!: Subscription;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {
    this.initAuthSync();
  }

  private initAuthSync(): void {
    this.authSub = this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.startPolling();
      } else {
        this.stopPolling();
      }
    });
  }

  private startPolling(): void {
    this.stopPolling(); // Eviter les doubles souscriptions
    this.loadAll();
    this.pollSub = interval(this.POLL_INTERVAL).pipe(
      switchMap(() => this.fetchAll()),
      catchError(() => of(null))
    ).subscribe(data => {
      if (data) {
        this._messages$.next(data.messages);
        this._conversations$.next(data.conversations);
        this._notifications$.next(data.notifications);
      }
    });
  }

  private stopPolling(): void {
    if (this.pollSub) {
      this.pollSub.unsubscribe();
    }
  }

  private loadAll(): void {
    this.fetchAll().subscribe(data => {
      this._messages$.next(data.messages);
      this._conversations$.next(data.conversations);
      this._notifications$.next(data.notifications);
    });
  }

  private fetchAll(): Observable<{ messages: ChatMessage[]; conversations: Conversation[]; notifications: AppNotification[] }> {
    return forkJoin({
      messages:      this.fetchAllMessages(),
      conversations: this.fetchAllConversations(),
      notifications: this.fetchAllNotifications()
    });
  }

  private fetchAllMessages(): Observable<ChatMessage[]> {
    return this.http.get<any[]>(`${this.API}/messages`).pipe(
      map(msgs => msgs.map(m => ({ ...m, timestamp: new Date(m.timestamp) }))),
      catchError(() => of([]))
    );
  }

  private fetchAllConversations(): Observable<Conversation[]> {
    return this.http.get<Conversation[]>(`${this.API}/conversations`).pipe(
      catchError(() => of([]))
    );
  }

  private fetchAllNotifications(): Observable<AppNotification[]> {
    return this.http.get<AppNotification[]>(`${this.API}/notifications`).pipe(
      catchError(() => of([]))
    );
  }

  // ─────────────────────────────────────────────
  // ENVOYER un message
  // ✅ senderId / receiverId sont des STRING
  // ─────────────────────────────────────────────
  sendMessage(payload: {
    senderId:     string;
    receiverId:   string;
    senderName:   string;
    receiverName: string;
    content:      string;
    fileUrl?:     string;
    fileName?:    string;
    fileType?:    string;
  }): Observable<ChatMessage> {

    return this.getOrCreateConversation(
      payload.senderId,
      payload.receiverId,
      payload.senderName,
      payload.receiverName
    ).pipe(
      switchMap(conversation => {
        const message: any = {
          conversationId: conversation.id!,
          senderId:       payload.senderId,
          receiverId:     payload.receiverId,
          senderName:     payload.senderName,
          receiverName:   payload.receiverName,
          content:        payload.content,
          timestamp:      new Date().toISOString(),
          isRead:         false,
          ...(payload.fileUrl && {
            fileUrl:  payload.fileUrl,
            fileName: payload.fileName,
            fileType: payload.fileType
          })
        };

        return this.http.post<ChatMessage>(`${this.API}/messages`, message).pipe(
          tap(() => {
            // ── Mettre à jour la conversation ──────────────────
            const updatedUnread: any = { ...conversation.unreadCount };
            updatedUnread[payload.receiverId] = (updatedUnread[payload.receiverId] || 0) + 1;

            this.http.patch(`${this.API}/conversations/${conversation.id}`, {
              lastMessage:     payload.content,
              lastMessageTime: new Date().toISOString(),
              unreadCount:     updatedUnread
            }).subscribe();

            // ── Créer une notification pour le destinataire ────
            const preview = payload.content.length > 40
              ? payload.content.slice(0, 40) + '…'
              : payload.content;
            const notif: AppNotification = {
              userId: payload.receiverId,
              text:   `${payload.senderName} vous a envoyé un message : "${preview}"`,
              time:   "À l'instant",
              type:   'warning',
              read:   false
            };
            this.http.post<AppNotification>(`${this.API}/notifications`, notif)
              .subscribe(saved => {
                const current = this._notifications$.getValue();
                this._notifications$.next([...current, saved]);
              });
          })
        );
      })
    );
  }

  // ─────────────────────────────────────────────
  // TROUVER ou CRÉER une conversation
  // ✅ Comparaison String(id) pour gérer tous les types
  // ─────────────────────────────────────────────
  private getOrCreateConversation(
    userId1: string,
    userId2: string,
    name1:   string,
    name2:   string
  ): Observable<Conversation> {
    return this.http.get<Conversation[]>(`${this.API}/conversations`).pipe(
      switchMap(conversations => {
        const existing = conversations.find(c =>
          (c.participantIds as any[]).map(id => String(id)).includes(userId1) &&
          (c.participantIds as any[]).map(id => String(id)).includes(userId2)
        );

        if (existing) return of(existing);

        const newConv: any = {
          participantIds:   [userId1, userId2],
          participantNames: { [userId1]: name1, [userId2]: name2 },
          lastMessage:      '',
          lastMessageTime:  new Date().toISOString(),
          unreadCount:      { [userId1]: 0, [userId2]: 0 }
        };

        return this.http.post<Conversation>(`${this.API}/conversations`, newConv);
      })
    );
  }

  // ─────────────────────────────────────────────
  // MARQUER comme lus
  // ✅ Tout en string
  // ─────────────────────────────────────────────
  markAsRead(currentUserId: string, otherUserId: string): void {
    this.http.get<any[]>(`${this.API}/messages`).subscribe(messages => {
      const unread = messages.filter(m =>
        String(m.senderId)   === otherUserId &&
        String(m.receiverId) === currentUserId &&
        !m.isRead
      );
      unread.forEach(msg => {
        this.http.patch(`${this.API}/messages/${msg.id}`, { isRead: true }).subscribe();
      });

      this.http.get<Conversation[]>(`${this.API}/conversations`).subscribe(convs => {
        const conv = convs.find(c =>
          (c.participantIds as any[]).map(id => String(id)).includes(currentUserId) &&
          (c.participantIds as any[]).map(id => String(id)).includes(otherUserId)
        );
        if (conv?.id) {
          const updatedUnread = { ...conv.unreadCount, [currentUserId]: 0 };
          this.http.patch(`${this.API}/conversations/${conv.id}`, {
            unreadCount: updatedUnread
          }).subscribe();
        }
      });
    });
  }

  // ─────────────────────────────────────────────
  // NOTIFICATIONS
  // ─────────────────────────────────────────────
  addBookingNotification(payload: {
    userId: any;
    text:   string;
    type?:  'info' | 'success' | 'warning' | 'error';
  }): void {
    const notif: AppNotification = {
      userId: payload.userId,
      text:   payload.text,
      time:   'À l\'instant',
      type:   payload.type || 'info',
      read:   false
    };
    this.http.post<AppNotification>(`${this.API}/notifications`, notif)
      .subscribe(saved => {
        const current = this._notifications$.getValue();
        this._notifications$.next([...current, saved]);
      });
  }

  markNotificationAsRead(notifId: string): void {
    this.http.patch(`${this.API}/notifications/${notifId}`, { read: true }).subscribe(() => {
      const current = this._notifications$.getValue().map(n =>
        n.id === notifId ? { ...n, read: true } : n
      );
      this._notifications$.next(current);
    });
  }

  // ─────────────────────────────────────────────
  // UTILITAIRES
  // ─────────────────────────────────────────────
  getMessagesByConversation(conversationId: string): Observable<ChatMessage[]> {
    return this.http.get<any[]>(`${this.API}/messages?conversationId=${conversationId}`).pipe(
      map(msgs => msgs
        .map(m => ({ ...m, timestamp: new Date(m.timestamp) }))
        .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())
      )
    );
  }

  getConversationsForUser(userId: string): Observable<Conversation[]> {
    return this.conversations$.pipe(
      map(convs => convs.filter(c =>
        (c.participantIds as any[]).map(id => String(id)).includes(userId)
      ))
    );
  }

  ngOnDestroy(): void {
    if (this.pollSub) this.pollSub.unsubscribe();
    if (this.authSub) this.authSub.unsubscribe();
  }
}