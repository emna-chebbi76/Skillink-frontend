import {
  Component, OnInit, OnDestroy, AfterViewChecked,
  ViewChild, ElementRef, ChangeDetectorRef
} from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { MessageService } from '../../core/services/message.service';
import { ChatMessage, Conversation } from '../../core/models/message.model';
import { User } from '../../core/models/user.model';
import { ActivatedRoute } from '@angular/router';
import { Subscription, combineLatest } from 'rxjs';

interface ConversationView {
  conversationId: string;
  otherUserId:    string;
  otherUserName:  string;
  lastMessage:    string;
  lastMessageTime: Date;
  unreadCount:    number;
}

@Component({
  selector:    'app-messages',
  templateUrl: './messages.component.html',
  styleUrls:   ['./messages.component.scss']
})
export class MessagesComponent implements OnInit, OnDestroy, AfterViewChecked {

  @ViewChild('messagesEnd') messagesEnd!: ElementRef;

  currentUser: User | null = null;
  conversationViews: ConversationView[] = [];
  selectedConv: ConversationView | null = null;
  currentMessages: ChatMessage[] = [];
  newMessage  = '';
  searchQuery = '';
  private subs = new Subscription();
  private shouldScrollBottom = false;

  constructor(
    private authService:    AuthService,
    private messageService: MessageService,
    private route:          ActivatedRoute,
    private cdr:            ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    if (!this.currentUser) return;

    const dataSub = combineLatest([
      this.messageService.messages$,
      this.messageService.conversations$
    ]).subscribe(([messages, conversations]) => {
      this.buildConversationViews(conversations, messages);
      if (this.selectedConv) {
        this.loadCurrentMessages(messages);
      }
      this.cdr.detectChanges();
    });
    this.subs.add(dataSub);

    const routeSub = this.route.queryParams.subscribe(params => {
      const providerId   = params['providerId'];
      const providerName = params['providerName'];
      if (providerId && providerName) {
        this.openOrCreateConversation(String(providerId), providerName);
      }
    });
    this.subs.add(routeSub);
  }

  ngAfterViewChecked(): void {
    if (this.shouldScrollBottom) {
      this.scrollToBottom();
      this.shouldScrollBottom = false;
    }
  }

  // ──────────────────────────────────────────
  // Construire la liste des conversations
  // ──────────────────────────────────────────
  buildConversationViews(conversations: Conversation[], messages: ChatMessage[]): void {
    if (!this.currentUser) return;
    const uid = String(this.currentUser.id);

    this.conversationViews = conversations
      .filter(c => (c.participantIds as any[]).some((id: any) => String(id) === uid))
      .map(c => {
        const otherId   = (c.participantIds as any[]).map(id => String(id)).find(id => id !== uid) || '';
        const otherName = (c.participantNames as any)[otherId] || 'Utilisateur';
        const unread    = (c.unreadCount as any)[uid] ?? 0;

        return {
          conversationId:  String(c.id),
          otherUserId:     otherId,
          otherUserName:   otherName,
          lastMessage:     c.lastMessage || 'Aucun message',
          lastMessageTime: new Date(c.lastMessageTime),
          unreadCount:     unread
        } as ConversationView;
      })
      .sort((a, b) => b.lastMessageTime.getTime() - a.lastMessageTime.getTime());
  }

  // ──────────────────────────────────────────
  // Charger les messages de la conversation
  // ──────────────────────────────────────────
  loadCurrentMessages(allMessages: ChatMessage[]): void {
    if (!this.selectedConv) return;
    const prevCount = this.currentMessages.length;
    const cId = String(this.selectedConv.conversationId);

    this.currentMessages = allMessages
      .filter(m => String(m.conversationId) === cId)
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

    if (this.currentMessages.length > prevCount) {
      this.shouldScrollBottom = true;
    }
  }

  // ──────────────────────────────────────────
  // Sélectionner une conversation
  // ──────────────────────────────────────────
  selectConversation(conv: ConversationView): void {
    this.selectedConv       = conv;
    this.shouldScrollBottom = true;

    // ✅ conversationId est déjà une string
    this.messageService.getMessagesByConversation(conv.conversationId)
      .subscribe(msgs => {
        this.currentMessages    = msgs;
        this.shouldScrollBottom = true;
        this.cdr.detectChanges();
      });

    if (this.currentUser?.id) {
      // ✅ Passer les IDs en string directement
      this.messageService.markAsRead(
        String(this.currentUser.id),
        conv.otherUserId
      );
    }
  }

  // ──────────────────────────────────────────
  // Ouvrir ou créer une conversation
  // ──────────────────────────────────────────
  openOrCreateConversation(otherUserId: string, otherName: string): void {
    const existing = this.conversationViews.find(c => c.otherUserId === otherUserId);
    if (existing) {
      this.selectConversation(existing);
    } else {
      this.selectedConv = {
        conversationId:  '0',
        otherUserId,
        otherUserName:   otherName,
        lastMessage:     '',
        lastMessageTime: new Date(),
        unreadCount:     0
      };
      this.currentMessages = [];
    }
  }

  // ──────────────────────────────────────────
  // Envoyer un message
  // ──────────────────────────────────────────
  sendMessage(): void {
    if (!this.newMessage.trim() || !this.selectedConv || !this.currentUser?.id) return;

    const content   = this.newMessage.trim();
    this.newMessage = '';

    // ✅ senderId et receiverId en string, pas de Number()
    this.messageService.sendMessage({
      senderId:     String(this.currentUser.id),
      receiverId:   this.selectedConv.otherUserId,
      senderName:   `${this.currentUser.prenom} ${this.currentUser.nom}`,
      receiverName: this.selectedConv.otherUserName,
      content
    }).subscribe({
      next:  () => { this.shouldScrollBottom = true; },
      error: (err) => {
        console.error('Erreur envoi message:', err);
        this.newMessage = content;
      }
    });
  }

  // ──────────────────────────────────────────
  // Envoyer un fichier
  // ──────────────────────────────────────────
  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (!file || !this.selectedConv || !this.currentUser?.id) return;

    const reader = new FileReader();
    reader.onload = (e: any) => {
      // ✅ senderId et receiverId en string, pas de Number()
      this.messageService.sendMessage({
        senderId:     String(this.currentUser!.id),
        receiverId:   this.selectedConv!.otherUserId,
        senderName:   `${this.currentUser!.prenom} ${this.currentUser!.nom}`,
        receiverName: this.selectedConv!.otherUserName,
        content:      `📎 ${file.name}`,
        fileUrl:      e.target.result,
        fileName:     file.name,
        fileType:     file.type
      }).subscribe();
    };
    reader.readAsDataURL(file);
  }

  // ──────────────────────────────────────────
  // Recherche
  // ──────────────────────────────────────────
  get filteredConversations(): ConversationView[] {
    if (!this.searchQuery.trim()) return this.conversationViews;
    const q = this.searchQuery.toLowerCase();
    return this.conversationViews.filter(c =>
      c.otherUserName.toLowerCase().includes(q) ||
      c.lastMessage.toLowerCase().includes(q)
    );
  }

  // ──────────────────────────────────────────
  // Utilitaires
  // ──────────────────────────────────────────
  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  isToday(date: Date): boolean {
    return date.toDateString() === new Date().toDateString();
  }

  formatTime(date: Date): string {
    if (this.isToday(date)) {
      return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
  }

  isSentByMe(msg: ChatMessage): boolean {
    return String(msg.senderId) === String(this.currentUser?.id);
  }

  private scrollToBottom(): void {
    try { this.messagesEnd?.nativeElement?.scrollIntoView({ behavior: 'smooth' }); } catch {}
  }

  trackByMsgId(_: number, msg: ChatMessage): any        { return msg.id; }
  trackByConvId(_: number, conv: ConversationView): string { return conv.conversationId; }

  ngOnDestroy(): void { this.subs.unsubscribe(); }
}