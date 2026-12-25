import 'dart:async';
import 'dart:io';
import 'package:flutter/material.dart';
import 'account.dart';
import 'model.dart';
import 'ui.dart';
part 'explore.dart';
part 'register.dart';
part 'returns.dart';
part 'admin.dart';

void main() => runApp(const FindMyItem());

class FindMyItem extends StatelessWidget {
  const FindMyItem({super.key});
  @override
  Widget build(BuildContext context) {
    final shape = RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(9),
    );
    final outline = OutlineInputBorder(
      borderRadius: BorderRadius.circular(10),
      borderSide: const BorderSide(color: line),
    );
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: '내 물건을 찾아줘',
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(
          seedColor: teal,
        ).copyWith(primary: teal, surface: Colors.white, onSurface: ink),
        scaffoldBackgroundColor: Colors.white,
        dividerColor: line,
        appBarTheme: AppBarTheme(
          backgroundColor: Colors.white,
          foregroundColor: ink,
          surfaceTintColor: Colors.transparent,
          centerTitle: false,
          titleSpacing: 17,
          titleTextStyle: style(18, ink, FontWeight.w800),
          shape: const Border(bottom: BorderSide(color: line)),
        ),
        filledButtonTheme: FilledButtonThemeData(
          style: FilledButton.styleFrom(
            minimumSize: const Size(0, 48),
            shape: shape,
            textStyle: style(15, Colors.white, FontWeight.w700),
          ),
        ),
        outlinedButtonTheme: OutlinedButtonThemeData(
          style: OutlinedButton.styleFrom(
            minimumSize: const Size(0, 46),
            shape: shape,
            side: const BorderSide(color: line),
            padding: const EdgeInsets.symmetric(horizontal: 10),
          ),
        ),
        inputDecorationTheme: InputDecorationTheme(
          border: outline,
          enabledBorder: outline,
          hintStyle: style(14, const Color(0xff84959e), FontWeight.w400),
          contentPadding: const EdgeInsets.all(14),
        ),
        chipTheme: ChipThemeData(
          shape: const StadiumBorder(),
          showCheckmark: false,
          selectedColor: mint,
          backgroundColor: Colors.white,
          side: const BorderSide(color: line),
          labelStyle: style(13, teal),
          padding: EdgeInsets.zero,
        ),
      ),
      home: const Campus(),
    );
  }
}

class Campus extends StatefulWidget {
  const Campus({super.key});
  @override
  State<Campus> createState() => _CampusState();
}

class _CampusState extends State<Campus> {
  final board = Board();
  final searchFilters = ExploreFilters();
  final mapFilters = ExploreFilters();
  int tab = 0;
  static const titles = ['내 물건을 찾아줘', '물품 찾기', '지도 검색', '물품 등록', '내 활동'];
  void select(int index) {
    FocusManager.instance.primaryFocus?.unfocus();
    if (tab != index) setState(() => tab = index);
  }

  @override
  void dispose() {
    board.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: board,
    builder: (c, _) => Scaffold(
      backgroundColor: wash,
      appBar: AppBar(
        title: Text(titles[tab]),
        leading: tab == 0
            ? null
            : IconButton(
                icon: const Icon(Icons.arrow_back_ios_new, size: 19),
                onPressed: () => select(0),
              ),
        leadingWidth: 32,
        actions: [
          if (tab == 0)
            IconButton(
              onPressed: () => push(c, Alerts(board)),
              tooltip: '근처 알림 설정',
              icon: Badge(
                isLabelVisible: board.alerts.isNotEmpty,
                child: const Icon(Icons.notifications_none),
              ),
            ),
        ],
      ),
      body: SafeArea(
        top: false,
        child: KeyedSubtree(
          key: PageStorageKey(tab),
          child: switch (tab) {
            0 => ListView(
              children: [
                section('', [
                  Text('성결대학교  ·  캠퍼스 분실물', style: style(13, teal)),
                  gap,
                  Text(
                    '어떤 물건을 찾고 있나요?',
                    style: style(22, ink, FontWeight.w800),
                  ),
                  space,
                  TextField(
                    readOnly: true,
                    onTap: () => select(1),
                    decoration: const InputDecoration(
                      prefixIcon: Icon(Icons.search),
                      hintText: '물품명 또는 장소 검색',
                    ),
                  ),
                  gap,
                  Row(
                    children: [
                      Expanded(
                        child: OutlinedButton(
                          onPressed: () => select(2),
                          child: const Text('지도에서 찾기'),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(child: primary('물품 등록', () => select(3))),
                    ],
                  ),
                ]),
                section('', [
                  Row(
                    children: [
                      Expanded(child: label('최근 등록된 물품')),
                      TextButton(
                        onPressed: () => select(1),
                        child: const Text('전체 보기 ›'),
                      ),
                    ],
                  ),
                  ...cards(
                    c,
                    board,
                    board.items
                        .where(
                          (i) =>
                              i.stage != Stage.pending && i.stage != Stage.done,
                        )
                        .take(4),
                  ),
                ]),
              ],
            ),
            1 => Explore(board, false, searchFilters),
            2 => Explore(board, true, mapFilters),
            3 => ListView(
              padding: const EdgeInsets.all(18),
              children: [
                label('등록 유형 선택'),
                note('등록할 물품의 유형을 선택해 주세요.'),
                space,
                link(
                  Icons.search,
                  '분실물 등록',
                  '잃어버린 물건을 찾고 있어요',
                  () => push(c, Register(board, false)),
                ),
                gap,
                link(
                  Icons.inventory_2_outlined,
                  '습득물 등록',
                  '주인을 찾아줄 물건을 주웠어요',
                  () => push(c, Register(board, true)),
                ),
                gap,
                panel([
                  label('습득물 위탁 절차'),
                  gap,
                  for (final text in [
                    '①  물품 사진 및 발견 위치 등록',
                    '②  교내 지정 보관 장소 선택 및 전달',
                    '③  관리자 실물 입고 확인 후 보관',
                  ])
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 7),
                      child: Text(text, style: style(14, muted)),
                    ),
                ]),
              ],
            ),
            _ => itemFeed(
              board,
              board.items.where((i) => i.mine || i.claimed).toList(),
              header: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  link(
                    Icons.person_outline,
                    '내 계정',
                    '로그인 · 회원가입',
                    () => push(
                      c,
                      Scaffold(
                        appBar: AppBar(title: const Text('내 계정')),
                        body: const Account(),
                      ),
                    ),
                  ),
                  gap,
                  link(
                    Icons.notifications_none,
                    '근처 알림 설정',
                    '${board.center} · 반경 ${board.radius}m',
                    () => push(c, Alerts(board)),
                  ),
                  space,
                  label('내 등록 및 반환 신청'),
                  gap,
                ],
              ),
              footer: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  space,
                  link(
                    Icons.chat_bubble_outline,
                    '관리자 문의',
                    '문의 작성 및 내역',
                    () => push(c, Inquiry(board)),
                  ),
                  gap,
                  link(
                    Icons.admin_panel_settings_outlined,
                    '관리자 대시보드',
                    '로컬 시연 전용 · 입고 확인 및 반환 심사',
                    () => push(c, Admin(board)),
                  ),
                  gap,
                  const PrivacyNotice(),
                ],
              ),
            ),
          },
        ),
      ),
      bottomNavigationBar: DecoratedBox(
        decoration: const BoxDecoration(
          border: Border(top: BorderSide(color: line)),
        ),
        child: BottomNavigationBar(
          type: BottomNavigationBarType.fixed,
          currentIndex: tab,
          onTap: select,
          backgroundColor: Colors.white,
          elevation: 0,
          selectedItemColor: teal,
          unselectedItemColor: muted,
          selectedFontSize: 12,
          selectedLabelStyle: const TextStyle(fontWeight: FontWeight.bold),
          items: const [
            BottomNavigationBarItem(
              icon: Icon(Icons.home_outlined),
              label: '홈',
            ),
            BottomNavigationBarItem(icon: Icon(Icons.search), label: '물품 찾기'),
            BottomNavigationBarItem(
              icon: Icon(Icons.map_outlined),
              label: '지도',
            ),
            BottomNavigationBarItem(icon: Icon(Icons.add), label: '등록'),
            BottomNavigationBarItem(
              icon: Icon(Icons.person_outline),
              label: '내 활동',
            ),
          ],
        ),
      ),
    ),
  );
}

List<Widget> cards(BuildContext context, Board board, Iterable<Item> items) => [
  if (items.isEmpty) hint('표시할 물품이 없어요.'),
  for (final item in items) ...[
    panel([summary(item)], tap: () => push(context, Detail(board, item))),
    gap,
  ],
];

// Only build rows near the viewport, including when a search matches many items.
Widget itemFeed(
  Board board,
  List<Item> items, {
  required Widget header,
  Widget? footer,
  bool white = false,
}) {
  final rows = items.isEmpty ? 1 : items.length;
  return ListView.builder(
    padding: white ? EdgeInsets.zero : const EdgeInsets.all(18),
    itemCount: 1 + rows + (footer == null ? 0 : 1),
    itemBuilder: (context, index) {
      if (index == 0) return header;
      if (index > rows) return footer!;
      final item = items.isEmpty ? null : items[index - 1];
      return Container(
        color: white ? Colors.white : null,
        padding: EdgeInsets.fromLTRB(white ? 18 : 0, 0, white ? 18 : 0, 12),
        child: item == null
            ? hint('표시할 물품이 없어요.')
            : panel([
                summary(item),
              ], tap: () => push(context, Detail(board, item))),
      );
    },
  );
}
