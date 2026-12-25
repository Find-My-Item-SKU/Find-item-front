import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:find_my_item/main.dart';
import 'package:find_my_item/model.dart';
import 'package:find_my_item/ui.dart';

void main() {
  testWidgets('개인정보 안내가 내 활동과 로그인·회원가입에 표시된다', (tester) async {
    await tester.pumpWidget(const FindMyItem());
    for (final name in ['내 활동', '내 계정', '회원가입']) {
      await tester.tap(find.text(name).last);
      await tester.pumpAndSettle();
      expect(find.byType(PrivacyNotice), findsOneWidget);
    }
  });
  testWidgets('긴 검색 목록은 보이는 범위부터 만든다', (tester) async {
    final board = Board();
    addTearDown(board.dispose);
    board.items.addAll(
      List.generate(1000, (n) => Item('test-$n', 'campus', 0, Stage.stored)),
    );
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(body: Explore(board, false, ExploreFilters())),
      ),
    );
    expect(find.text('검색 결과 1003건'), findsOneWidget);
    expect(find.text('test-999', skipOffstage: false), findsNothing);
    expect(
      find.textContaining('test-', skipOffstage: false).evaluate().length,
      lessThan(30),
    );
  });
  testWidgets('검색과 지도 필터, 등록', (tester) async {
    await tester.pumpWidget(const FindMyItem());
    Future<void> tap(String t) async {
      await tester.tap(find.text(t).last);
      await tester.pumpAndSettle();
    }

    await tap('물품 찾기');
    await tester.enterText(find.byType(TextField), '지갑');
    await tester.pumpAndSettle();
    expect(find.text('갈색 반지갑'), findsOneWidget);
    expect(find.text('파란색 장우산'), findsNothing);
    await tap('지도');
    await tap('분실물');
    expect(find.text('검은색 무선 이어폰 케이스'), findsNothing);
    await tap('물품 찾기');
    expect(find.text('지갑'), findsOneWidget);
    expect(find.text('파란색 장우산'), findsNothing);
    expect(find.byType(CampusMap, skipOffstage: false), findsNothing);
    await tap('등록');
    await tap('분실물 등록');
    await tester.enterText(find.byType(TextField).first, '수첩');
    await tester.enterText(find.byType(TextField).at(1), '정문');
    await tap('분실물 등록 완료');
    await tap('확인');
    await tap('내 활동');
    expect(find.text('수첩'), findsOneWidget);
  });
  testWidgets('반환 신청에서 심사와 수령 완료까지', (tester) async {
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    await tester.pumpWidget(const FindMyItem());
    Future<void> tap(String text) async {
      final f = find.text(text).last;
      await tester.ensureVisible(f);
      await tester.pumpAndSettle();
      await tester.tap(f);
      await tester.pumpAndSettle();
    }

    const item = '검은색 무선 이어폰 케이스';
    await tap(item);
    await tap('반환 신청');
    await tester.enterText(find.byType(TextField).first, '뚜껑 안쪽 작은 흠집');
    await tester.enterText(find.byType(TextField).last, '학술정보관');
    await tap('반환 신청 제출');
    await tap('확인');
    await tap('내 활동');
    await tap('관리자 대시보드');
    await tap(item);
    await tap('실물 또는 비공개 사진과 신청 설명 대조 완료');
    await tap('반환 승인');
    await tap('확인');
    await tap(item);
    await tap('신청자 확인 및 실물 인계 완료');
    await tap('수령 완료');
    expect(find.text('수령 확인  0'), findsOneWidget);
  });
  testWidgets('습득 등록과 입고 처리', (tester) async {
    tester.view.physicalSize = const Size(375, 812);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    await tester.pumpWidget(const FindMyItem());
    Future<void> tap(String text) async {
      final f = find.text(text).first;
      await tester.ensureVisible(f);
      await tester.pumpAndSettle();
      await tester.tap(f);
      await tester.pumpAndSettle();
    }

    await tap('등록');
    await tap('습득물 등록');
    await tester.enterText(find.byType(TextField).first, '보조 배터리');
    await tester.enterText(find.byType(TextField).at(1), '학술정보관');
    await tap('다음');
    await tap('다음');
    await tap('습득물 등록 완료');
    await tap('확인');
    await tap('내 활동');
    await tap('관리자 대시보드');
    await tap('보관 장소 · 입고 관리');
    await tap('실물 입고 및 외형 확인');
    await tap('비공개 특징 노출 여부 확인');
    await tap('입고 확인 및 사진 분류 완료');
    expect(find.text('보조 배터리'), findsNothing);
  });
}
