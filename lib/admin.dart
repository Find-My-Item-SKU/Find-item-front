part of 'main.dart';

class Admin extends StatelessWidget {
  const Admin(this.board, {super.key});
  final Board board;
  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: board,
    builder: (c, _) {
      final pending = board.items.where((i) => i.stage == Stage.pending);
      final reviews = board.items.where((i) => i.stage == Stage.review);
      final approved = board.items.where((i) => i.stage == Stage.approved);
      return page('관리자 대시보드', [
        hint('시연용 관리자 화면 · 이 기기의 예시 데이터만 표시됩니다.'),
        space,
        link(
          Icons.inventory_2_outlined,
          '보관 장소 · 입고 관리',
          '입고 대기 ${pending.length}건',
          () => push(c, Intake(board)),
        ),
        space,
        label('반환 신청 심사  ${reviews.length}'),
        gap,
        if (reviews.isEmpty) note('심사 대기 중인 신청이 없어요.'),
        for (final i in reviews) ...[
          panel([summary(i)], tap: () => push(c, Review(board, i))),
          gap,
        ],
        space,
        label('수령 확인  ${approved.length}'),
        gap,
        if (approved.isEmpty) note('승인 후 방문을 기다리는 물품이 없어요.'),
        for (final i in approved) ...[
          panel([summary(i)], tap: () => push(c, Handover(board, i))),
          gap,
        ],
        if (board.inquiries.isNotEmpty) ...[
          space,
          label('접수된 문의'),
          for (final s in board.inquiries) ListTile(title: Text(s)),
        ],
        if (board.blocked)
          OutlinedButton(
            onPressed: () {
              board.rejected = 0;
              board.until = null;
              board.update();
            },
            child: const Text('시연 계정 신청 제한 해제'),
          ),
      ]);
    },
  );
}

class Intake extends StatelessWidget {
  const Intake(this.board, {super.key});
  final Board board;
  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: board,
    builder: (c, _) {
      final pending = board.items.where((i) => i.stage == Stage.pending);
      return page('보관 장소 · 입고 관리', [
        section('지정 보관 장소', [
          for (final (n, s) in places.indexed) ...[
            Row(
              children: [
                const CircleAvatar(
                  backgroundColor: mint,
                  child: Icon(Icons.location_on_outlined, color: teal),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(s, style: style(15)),
                      note('평일 ${hours[n]}'),
                      tag(n == 2 ? '운영 협의 예정' : '운영 중', n == 2 ? muted : green),
                    ],
                  ),
                ),
              ],
            ),
            if (n != 2) const Divider(height: 30),
          ],
        ]),
        section('입고 확인 및 공개/비공개 사진 분류', [
          if (pending.isEmpty) note('입고 대기 중인 물품이 없어요.'),
          for (final i in pending) ...[
            IntakeCard(board, i, key: ObjectKey(i)),
            gap,
          ],
        ]),
      ], grouped: true);
    },
  );
}

class IntakeCard extends StatefulWidget {
  const IntakeCard(this.board, this.item, {super.key});
  final Board board;
  final Item item;
  @override
  State<IntakeCard> createState() => _IntakeCardState();
}

class _IntakeCardState extends State<IntakeCard> {
  bool verified = false, privateChecked = false;
  late final photos = [
    if (widget.item.photo != null) widget.item.photo!,
    if (widget.item.privatePhoto != null) widget.item.privatePhoto!,
  ];
  File? public;
  @override
  Widget build(BuildContext context) {
    final i = widget.item;
    return panel([
      Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [tag('실물 미확인', gold), note('입고 대기')],
      ),
      gap,
      summary(i, compact: true),
      gap,
      note(places[i.storage]),
      const Divider(height: 28),
      if (photos.isNotEmpty) ...[
        note('외관 사진 한 장만 공개하세요. 선택하지 않은 사진은 비공개입니다.'),
        gap,
        for (final file in photos)
          CheckboxListTile(
            contentPadding: EdgeInsets.zero,
            title: ItemPhoto(file, height: 98),
            subtitle: Text(public == file ? '공개 사진' : '비공개 사진'),
            value: public == file,
            onChanged: (v) => setState(() => public = v! ? file : null),
          ),
      ],
      CheckboxListTile(
        contentPadding: EdgeInsets.zero,
        controlAffinity: ListTileControlAffinity.leading,
        value: verified,
        onChanged: (v) => setState(() => verified = v!),
        title: Text('실물 입고 및 외형 확인', style: style()),
      ),
      CheckboxListTile(
        contentPadding: EdgeInsets.zero,
        controlAffinity: ListTileControlAffinity.leading,
        value: privateChecked,
        onChanged: (v) => setState(() => privateChecked = v!),
        title: Text('비공개 특징 노출 여부 확인', style: style()),
      ),
      gap,
      OutlinedButton(
        onPressed: verified && privateChecked
            ? () {
                i.photo = public;
                i.privatePhotos = photos.where((f) => f != public).toList();
                i.privatePhoto = null;
                i.stage = Stage.stored;
                widget.board.notifyMatch(i);
                widget.board.update();
                message(context, '입고 확인이 완료됐어요.');
              }
            : null,
        child: const Text('입고 확인 및 사진 분류 완료'),
      ),
    ]);
  }
}

class Review extends StatefulWidget {
  const Review(this.board, this.item, {super.key});
  final Board board;
  final Item item;
  @override
  State<Review> createState() => _ReviewState();
}

class _ReviewState extends State<Review> {
  bool checked = false;
  Future<void> decision(bool reject) async {
    String reason = '';
    final result = await push<String>(
      context,
      Builder(
        builder: (c) => page(
          reject ? '반환 거절' : '추가 증빙 요청',
          [
            summary(widget.item, compact: true),
            space,
            field(
              reject ? '거절 사유' : '추가 확인 내용',
              '신청자에게 전달할 내용을 입력해 주세요.',
              (s) => reason = s,
              lines: 4,
            ),
          ],
          action: primary(reject ? '거절 처리' : '추가 증빙 요청', () {
            if (reason.trim().isEmpty) {
              message(c, '사유를 입력해 주세요.');
              return;
            }
            Navigator.pop(c, reason.trim());
          }),
        ),
      ),
    );
    if (result == null || !mounted) return;
    if (reject) {
      widget.board.reject(widget.item, result);
    } else {
      widget.item
        ..reason = result
        ..stage = Stage.more;
      widget.board.update();
    }
    Navigator.pop(context);
  }

  @override
  Widget build(BuildContext context) {
    final i = widget.item;
    return page(
      '반환 신청 심사',
      [
        Row(
          children: [
            Expanded(child: label('반환 신청 건')),
            badge(i),
          ],
        ),
        gap,
        summary(i, compact: true),
        gap,
        hint(
          '이전 거절 ${widget.board.rejected}회 · 3회 누적 시 10분 대기 / 추가 3회 시 신청 중단',
        ),
        space,
        label('신청자 특징 설명'),
        gap,
        Container(
          padding: const EdgeInsets.all(14),
          decoration: const BoxDecoration(
            color: mint,
            border: Border(left: BorderSide(color: teal, width: 3)),
          ),
          child: Text(i.claim),
        ),
        gap,
        note('${dateText(i.lostOn!)} · ${i.lossPlace}'),
        if (i.proof != null) ItemPhoto(i.proof!, height: 160),
        space,
        label('비공개 검증 사진 (관리자 전용)'),
        gap,
        if (i.privatePhotos.isEmpty)
          panel([
            gap,
            const Icon(Icons.lock_outline, color: gold),
            gap,
            Center(
              child: Text('비공개 사진 미첨부 · 실물 대조 필요', style: style(13, gold)),
            ),
            gap,
          ], color: const Color(0xfffff8eb))
        else
          for (final file in i.privatePhotos) ItemPhoto(file, height: 168),
        space,
        label('AI 특징 비교 결과'),
        gap,
        panel([
          Wrap(
            alignment: WrapAlignment.spaceBetween,
            children: [tag('불확실', gold), note('자동 승인 없음')],
          ),
          gap,
          note('외부 AI 미연동 · 실물과 신청 내용을 직접 확인해 주세요.'),
        ], color: mint),
        CheckboxListTile(
          contentPadding: EdgeInsets.zero,
          controlAffinity: ListTileControlAffinity.leading,
          title: Text('실물 또는 비공개 사진과 신청 설명 대조 완료', style: style(13)),
          value: checked,
          onChanged: (v) => setState(() => checked = v!),
        ),
      ],
      action: Row(
        children: [
          Expanded(
            child: OutlinedButton(
              onPressed: () => decision(false),
              child: const Text('추가 확인'),
            ),
          ),
          const SizedBox(width: 6),
          Expanded(child: primary('거절(사유)', () => decision(true), color: red)),
          const SizedBox(width: 6),
          Expanded(
            child: primary(
              '반환 승인',
              checked
                  ? () {
                      i.stage = Stage.approved;
                      widget.board.update();
                      Navigator.pushReplacement(
                        context,
                        MaterialPageRoute(
                          builder: (c) => page('승인 처리 결과', [
                            space,
                            const Icon(
                              Icons.check_circle_outline,
                              color: teal,
                              size: 52,
                            ),
                            space,
                            label('반환 신청을 승인했어요'),
                            gap,
                            hint('신청자는 내 활동에서 수령 장소를 확인할 수 있어요.'),
                          ], action: primary('확인', () => Navigator.pop(c))),
                        ),
                      );
                    }
                  : null,
            ),
          ),
        ],
      ),
    );
  }
}

class Handover extends StatefulWidget {
  const Handover(this.board, this.item, {super.key});
  final Board board;
  final Item item;
  @override
  State<Handover> createState() => _HandoverState();
}

class _HandoverState extends State<Handover> {
  bool checked = false;
  @override
  Widget build(BuildContext context) => page(
    '반환 완료 처리',
    [
      summary(widget.item, compact: true),
      space,
      label(places[widget.item.storage]),
      gap,
      CheckboxListTile(
        title: const Text('신청자 확인 및 실물 인계 완료'),
        value: checked,
        onChanged: (v) => setState(() => checked = v!),
      ),
    ],
    action: primary(
      '수령 완료',
      checked
          ? () {
              widget.item.stage = Stage.done;
              widget.board.update();
              Navigator.pop(context);
            }
          : null,
    ),
  );
}
