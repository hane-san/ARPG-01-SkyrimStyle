// The island of the dawn flower (D031): the plan, the heights, the seven threads and what they open. Pure rules, no DOM.
// An invented island after Ryukyuan stories; docs/dawn-island.md keeps what is told apart from what was made up here.
// One letter is one cell of 7.5 m. Walked on: s sand, j jetty, b sandbar, U Y O V J hearts of a place, . lane, y yard,
// R hearth, w boardwalk, B boats, c castle court, / gate of the castle, f forest floor, u spiral, K crown, r root bridge,
// g meadow, S star sand, o cave, a sea floor, i stair of light, e cape, = rainbow, n heaven. Not walked on: ~ m shallows,
// d beach rock, q reef rock, T wood, h house and wall, k thread-banana, p paddy, C castle wall, H hall, v lilies,
// z tall grass, x rock, l shining pool, A coral, L dragon's hall, G the garden nobody enters.
const PLAN=`
               ~~~~~~~~~~~~~~~~~~~~~       ~~~~~~~~~
             ~~~~~~~~~~~~~~~~~~~~~~~~~   ~~~~~~~~~~~~
            ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
         ~~~~SSSSSSSSSSSSSTTTTT~~~~~~~~~~~~~~~~~~~~~~~
       ~~~~~~SSSSSSSSSSSSSSTTTTTTT~~~~~~~~TTTTTTT~~~~~~~
      ~~~~~~~SSSSSSSSSSSSSSSzzzzzzzzzzz~~TTTxxxxxxT~~~~~
     ~~~~~~~~vvggggggggggggvzgggggzgggz~~Txxxxxxxxxx~~~~~
     ~~~~~~~Tgggggvgggggggvgzgzzzgzgzgz~TTxxxxxxxxxxTT~~~
     ~~~   TTgggggggggggggggzgzgggzgzzzTTxxxxxxxxxxxxT
    ~~~~   TTgggggggggggggggggzgzzzgggzTxxxxxxxxxxxxxxT
    ~~~~   TTgggggggggggggggzzzgzgggzgzxxxxxxxxxxxxxxxx
    ~~~~  TTTgggggggggggggggzgggzgzzzgzxxxxoooxxxxxxxxx
    ~~~~  TTTgggvgggggggvgggzgzzzgzggggoooooooxxxxxxxxx
   ~~~~~ TTTTgTggggggggggggTzgzgggzgzgzxxxxoloxxoooxxxx
  ~~~~~TTTTTTgTTTggggggggTTTzgggzgggzgzxxxxooxoooloxxxxT
 ~~~~~TTTTTCCcCCTTTTTTTTTTTTzzzzzzgzzzzxxxxxoxoxoooxxxxT
~~~~~CCCCCCCCcCCCTTTTTTTTTTTTTTTT..TTTTxxooooxoxxxoxxxxT
~~~~CCcccccccccccCCTTTTTTTTTTTTTT.TT TTxxoloooooooooxxxT
~~~~CcccCCccCCccccCTTTTTTTTTTTT  .   TTxxolooxxolllooAAAAAAAAAAAAAAAAAAA
~~~CCcccCHHHCcccccCTTT           .   TTxxoooxoooolloxAAAAAaaaaaAAAAAAAAA
~~~OccccCHHHCccccCCTTT      TTTTT.TTT TxxxoxxxxooooxxAAAaaaAAaaaaAAAAAAA
~~~CCCcccccccccccCTTTTT   TTTTTTT.TTTTTxfooxxxxxxooxxAAaaAAAAAAAaaaAAAAA
~~~TTCCCCC/CCCCCCCCTTTT  TTTTTTTT.TTTTTxfxxxxxxxxxooxAAaAAaaaaaAAAaaAAAA
~~TTTCcccccccccccccCTTT  TTTTTTTT.TTTTTxfxxxxxxxxxxooaaaAaaaAaaaaAAaAAAA
~~TTTCccccccCCcccccrrrrrrTTTTTTTT.TTTTTxfxxxxxxxxxxxxAaaaaaAAAaaaAaaAAAA
~~TTTCccccccCCccccCCTTTTrTTTTTTTT.TTTTTTfTTTxxxxxxTTTAAAaaLLLLLaaaaAAAAA
~~TTTCCCCCCCCCC/CCCCTTTTrTTTTTTTT.TTTTTTfTTTTTTTTTTT AAaaALLVLLAaaaaAAAA
~~TTCccccccccccccccCTTTTrTTTTT........TTfTTTTTTTTTT  AAaaALaaaLAAAAaAAAA
~~~TCccCCCcccccCCCcCTTTTrTTTTTf.TTTTT.TTffTTTTTTTTT  AAAaaALaLAaaaaAAAAA
~~~TCccCCCcccccCCCcCTTTTrTTTTTuuuuuuu.fTTfTTTTTTTTTT AAAAaaaaaaaaAAAAAAA
~~TTCccccccccccccccCTTTTrrrrrrrKKKKKu.ffTfTTTTTTTTTT AAAaaAaaaAaaAAAAAAA
~~TTCCcccccccccccCCTTTTTTTTTTTTKKKKKuTTfffTTTTTTTTTT AAAaAAAaAAAaaAAAAAA
~TTTTCCCCCCCcCCCCCTTTTTTTTTTTTTKKKKKuT.fffTTTTTTTTTT AAaaaAAaAAaaaAAAAAA
~TTTTTTTTTTT.TTTTTTTTTTTTTTTTTTKKKKKuT.TTfTTTTTTTTT  AAaAaaaaaaaAaaAAAAA
~TTTTTTTT.......TTTTTTTTTTTTTTTKKKKKuT.TTfTTTTTTTTT  AAaAAAAaAAAAAaAAAAA
~TTTTkkkkTTkkT.kkkkTTTTTTTTTTTTTuuuuu..TTfTTTTTTTTT  AAaaaaaaaaaaaaAAAAA
~TTTTk.....k...pppkTTTTTTffTTTTTT......TTffTTTTTTTT  AAAAAAAaAAAAAAAAAAA
~TTTTk.ppp.kkk.....TTTTTffTffTfffTTTT.TffTfTTTTTTTT   AAAAAAiiiAAAAAAAAA
~TTTTT.ppp.....kkYkTTTTTfTTTfffTTfffffffTffTTTTTTT    AAAAAAAAiAAAAAAAAA
~TTTTk.ppp.ppp.kk..TTTTTfffTTTfTTfTTffTfffTTTTTTTT    AAAAAiiiiAAAAAAAAA
~TTTTk.....ppp.ppp.kTTTTTTfffTfTffTTfTTffTTTTTTTTTTTTTTTAAAiAAAAAAAAAAAA
TTTTTkkTkk.ppp.ppp.TTTTTTTTTfffffTffffTTfTTTTTTTTTTTTTTTTT i
~TTTTppp.k.....ppp....TTTTTTTTTT.TTTTTTTTTTTTTTTTTTTTvvvvvvivvvv
~TTTTppp.kpp.k.kkk.kk.TTTTTTTTTT.TTTTTTTTTTTTTTTTTTTvvveee.eevvvvvv
~TTTTppp.....k.....kk.T.....h.......h.....TTTTTTTTTTvveee..eeeevvvv
~TTTTTTTT.TTTTTTTTTTT.T.hhh.h.hh.hh.h.hhh.TTT.....TTveeev.eeveeeevv~
mmmmTTTTTwTTTTTTTTTTT.T.hyh...hh.hh...hyh.TTT.TTT.TTveeee.eeeeeeeevv
mmmmmmmmmwmmmmmmmmmmT.T.h.hhh.......hhh.h.TTT.GGG.TTveeve.....eeeeev
mmmmmmwwwwwwwmmwwwmTT.....hhh.hhhhh.hhh.......GGG...................===========nn
mmmmmmwmmmmmwmmwmwmmmTT.h.....hyRyh.....h.TTT.GGG.TTveeve.eeeeeeeeev         nnnnnn
mmmmmmwmmmmmwwwwmwmmmTT.hhh.h.hhyhh.h.hhh.TTT.vvv.TTveeee.eeveeeevvv        nnnnnnn
mmmmmwwwmmmmmmwmmwwmmTT.....h.h...h.h.....TTT.....TTvveee..eeeeevvv~        nnnnnnnn
mmmmmwmwmmwwwmwmmmwmmTT.hhh.h.h.h.h.h.hhh.TTTTT.TTTTvvvee.eeeevvvvv~        nnnnnnnn
mmmmmwmwwwwmwwwmmmwmmTT.hyh.h...h...h.hyh.TTTTT.TTTTvvvveeeeevvvv~~~        nnnnnnnn
mmmmmwmmmmmmmmmmmmwmmTT...h.hhhhhhhhh.h...TTTTT.TTTTTvvvvvvvvvvv~~          nnnnnnnn
mmmmmwwwwmmwwwwwwwwmmTTTT..............TTTT~TTT.TTTTTTTTT~~~~~~~~           nnnnnnn
mmmmmmmmwwwwmmmmwmmmm~TTTTTTTTTT.TTTTTTTTTT~~~T.TTTTTTT~~~~~~~~~             nnnnnn
mmmmmmmmmmmmmmmmwmmmmssddsssssssssssddsssssdssss~~~~~~~~~~~~~~                nnnn
mmmmmmmmmmmmmmmmwBBBsssssssdssdsssssssssdssssss~~~~~~~~~~~~~~                  =
~~~~~~~~~~~~~~~~~ssssssssssssssssssdsssssssssss~~~~~~~~~~                      =
~~~~~~~~~~~~~~~~~~~~dsssssssssssjsssssssssdssd                                 =
    ~~~~~~~~~~~~~~~~~b~~~~~~~~~~j~~~~~~~~~~~=~~~~~~                            =
    ~~~~~~~~~~~~~~~~~b~~~~~~~~~~~~~~~~~~~~~~=~~~~~~                            =
    ~~~~~~~~~~~~~~b~~b~~~~~~~~~~~~~~~~~~~~~~=~~~~~~                            =
    ~~~~~~~~~bbb~bbbbb~~~~~~~~~~~~~~~~~~~~~~=~~~~~~                            =
    ~~~~~~~bbqbbbbb~~~~~~~~~~~~~~~~~~~~~~~~~====================================
    ~~~~~~bbbbbqbb~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ~~~~~~bUbqbbbq~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ~~~~~~~bbbbbb~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ~~~~~~~~~bb~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~`.slice(1).split('\n');
const LEVEL=`
3m3m3m3m3m3m3m3m3m3m3m3m3m3m3m5656565656565656565656565656565656565656563m3m3m3m3m3m3m565656565656565656
3m3m3m3m3m3m3m3m3m3m3m3m3m565656565656565656565656565656565656565656565656563m3m3m565656565656565656565656
3m3m3m3m3m3m3m3m3m3m3m3m5656565656565656565656565656565656565656565656565656565656565656565656565656565656
3m3m3m3m3m3m3m3m3m565656565r5r5r5r5r5r5r5r5r5r5r5r5r64656463615656565656565656565656565656565656565656565656
3m3m3m3m3m3m3m5656565656565u5u5u5u5u5u5u5u5u5u5u5u5u5u6c6b696663616056565656565656566062626262626156565656565656
3m3m3m3m3m3m565656565656566666666666666666666666666666667m7m7m7m7m7m7m7m7m7m7m5656606365646464646464615656565656
3m3m3m3m3m56565656565656567d7d6q6q6q6q6q6q6q6q6q6q6q6q7d7m7m7m7m7m7m7m7m7m7m7m565663646464646464646464645656565656
3m3m3m3m3m565656565656566378787878787d787878787878787d787m7m7m7m7m7m7m7m7m7m7m566366646464646464646464646360565656
3m3m3m3m3m5656563m3m3m61657m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m626664646464646464646464646464
3m3m3m3m565656563m3m3m63677m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m65646464646464646464646464646461
3m3m3m3m565656563m3m3m64677m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m78787878787878787878787878787878
3m3m3m3m565656563m3m6164677m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m7m787878786a6065787878787878787878
3m3m3m3m565656563m3m61647i887q7m7d7m7m7m7m7m7m7m7d7m7m7m7m7m7m7m7m7m7m7m7m7m7m7e746u6k6a605w787878787878787878
3m3m3m56565656563m636464828u7x7m7m7m7m7m7m7m7m7m7m7m7m6k7m7m7m7m7m7m7m7m7m7m7m787878785p5c5n78785k5j5i78787878
3m3m565656565661656869698m9g826a6d7m7m7m7m7m7m7m7m6k6k6k7m7m7m7m7m7m7m7m7m7m7m787878785g5f785d5c5b4y597878787861
3m56565656566165696c6da0a0a0a0a06a6c6e6f6h6j6k6k6k6k6k6k7m7m7m7m7m7m7m7m7m7m7m7878787878567855785555557878787863
5656565656a0a0a0a0a0a0a0a0a0a0a0a06c6a6b6c6e6f6g6f6e6d6d6e6e6d6b697l7m6563656a78784o4o4o4o784o7878784o7878787864
56565656a0a0a0a0a0a0a0a0a0a0a0a0a0a0a06768696a6a6968676868686765647i62613m656a78784o4c4o4o4o4o4o4o4o4o4o78787864
56565656a0a0a0a0a0a0a0a0a0a0a0a0a0a0a06a66646464636262636363613m3m7d3m3m3m636878784o4c4o4o78784o4c4c4c4o4o3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3232
565656a0a0a0a0a0a0a0a0a0a0a0a0a0a0a0a06c68643m3m3m3m3m3m3m3m3m3m3m783m3m3m616678784a4a4a784a4a4a4a3y3y4a783c3c3c3c3c1d1h1k1k1h3c3c3c3c3c3c3c3232
565656a0a0a0a0a0a0a0a0a0a0a0a0a0a0a0a06e6a653m3m3m3m3m3m6263636464736564623m647878784m787878784a4a4a4a78783c3c3c191c1g3c3c1i1e1a183c3c3c3c3c3232
565656a0a0a0a0a0a0a0a0a0a0a0a0a0a0a06k6h6c67613m3m3m6165676869696a6y6a6967656364645m527878787878783s3s78783c3c181b3c3c3c3c3c3c3c181b1f3c3c3c3232
565656666d9l9l9l9l9l9l9l9l9l9l9l9l9l9l6j6e68613m3m6166696b6d6e6f6g6t6h6f6d6a68786e787878787878787878362u783c3c1a3c3c1k1j1g1c193c3c3c1i1k3c3c3232
565661686f9696969696969696969696969696966f69623m3m65696c6f6h6i6k6k6o6k6k6j6h6e786e787878787878787878782b211s1i1c3c1j1k1h3c1a18191d3c3c1k3c3c3232
565662696g9696969696969696969696969696969669623m63686c6g6i6k6k6k6k6j6k6k6k6k6k786e7878787878787878787878783c1b1f1j1k1i3c3c3c191b1f3c1k1i3c3c3232
5656636a6g9696969696969696969696969696966h696262676c6g6j6k6k6k6k6k6e6k6k6k6k6k6k6e6k6k6k6464646464646866643c3c3c1k1j32323232321e1i1k1j3c3c3c3232
5656636a6f8r8r8r8r8r8r8r8r8r8r8r8r8r8r8r6f68626e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6k6k6k6k6e6864623m3c3c1k1k3c32321832323c1k1k1h1d3c3c3232
565662688c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c6c66646e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6k6k6k6k6g6a643m3m3c3c1k1i3c3218191c323c3c3c3c1a3c3c3232
565656668c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c6963666e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6k6k6k6k6h6b653m3m3c3c3c1f1b3c321b323c1k1j1f1b3c3c3c3232
565656648c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c6662686e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6k6k6k6k6i6c66603m3c3c3c3c19181a1e1i1k1j1g3c3c3c3c3c3232
565660658c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c6864696e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6k6k6k6k6i6c67613m3c3c3c1a183c1d1h1j3c1h1d3c3c3c3c3c3232
565663688c8c8c8c8c8c8c8c8c8c8c8c8c8c8c6g6c676b6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6k6k6k6k6h6c67613m3c3c3c183c3c3c1j3c3c3c1b183c3c3c3c3232
5660666a6f888888888888888888888888886k6k6f6b6d6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6k6k6k6k6f6b66613m3c3c19181a3c3c1k3c3c1c19183c3c3c3c3232
5663686d6h7i7i7i7i7i7i7i837i7i7i7i7i6k6k6j6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6k6k6k6j6f6a653m3m3c3c183c1d1h1k1k1h1d193c1a1d3c3c3c3232
56656a6e81818181818181818181818181818181816g6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6k6k6k6j6e6a643m3m3c3c193c3c3c3c1i3c3c3c3c3c1g3c3c3c3232
56656a6f7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u6h6c6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6k6k6k6i6e69633m3m3c3c1b1f1j1k1j1f1b18181b1f1j3c3c3c3232
56656a6f7n7n7n7n7n7n7n7n7n7n7n7n7n7n7n7n7n6g6a6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6k6k6k6i6e68623m3m3c3c3c3c3c3c3c1c3c3c3c3c3c3c3c3c3c3232
5664696f7g7g7g7g7g7g7g7g7g7g7g7g7g7g7g7g7g6g6a6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6k6k6j6g6c67603m3m3m323232323232323232323232323232323232
5663696f7a7a7a7a7a7a7a7a7a7a7a7a7a7a7a7a7a6g6a6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6k6i6g6e6a643m3m3m3m323232323232323232323232323232323232
5664696g73737373737373737373737373737373736h6a6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6f6e6d6a66613m3m3m3m323232323232323232323232323232323232
56656b6i6w6w6w6w6w6w6w6w6w6w6w6w6w6w6w6w6w6i6b6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6c6b6966626161616263626132323232323232323232323232323232
60666c6j6p6p6p6p6p6p6p6p6p6p6p6p6p6p6p6p6p6j6c6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6e6867666666666667686968666361
56666d6k6i6i6i6i6i6i6i6i6i6i6i6i6i6i6i6i6i6e6c6e6e6e6e6e6e6e6e6e6c6e6e6e6e6e6e6e6e6e6e6e67696b6c6c6c6d6d6e6i6i6i6i6i6i6i6i6i6i6i
56666d6j6c6c6c6c6c6c6c6c6c6c6c6c6c6c6c6c6c6c6464646464646464646468646464646464646464646a6d6g6h6i6i6j6k6k6y6y6y7c7c7c7c787c6y6y6y6y6y6y
56646b6h65656565656565656565656565656565656a646464646464646464646464646464646464646464666i6l6o6r6u6x70736y6y7c7c7c7c7c7c7c7d7f6y6y6y6y
5663696f5y5y5y5y5y5y5y5y5y5y5y5y5y5y5y5y5y68646464646464646464646464646464646464646464666i6l6o6r6u6x70736y7c7c7c6y7c7c7c6y7d7f7g7i6y6y56
5a5a5a5a62626262625t626262626262626262626666646464646464646464646464646464646464646464666i6l6o6r6u6x70736y7c7c7c7c7c7c7c7c7d7f7g7i7j6y6i
5a5a5a5a5a5a5a5a5a5t5a5a5a5a5a5a5a5a5a5a6664646464646464646464646464646464646464646464666i6l6o6r6u6x70736y7c7c6y7c7c7c7c7c7d7f7g7i7j7k6y
5a5a5a5a5a5a5t5t5t5t5t5t5t5a5a5t5t5t5a666664646464646464646464646464646464646464646464666i6l6o6r6u6x70737c7c7c7c7c7c7c7c7c7d7f7g7i7j7k7m
5a5a5a5a5a5a5t5a5a5a5a5a5t5a5a5t5a5t5a5a5a6i646464646464646464646464646464646464646464666i6l6o6r6u6x70736y7c7c6y7c7c7c7c7c7d7f7g7i7j7k6y
5a5a5a5a5a5a5t5a5a5a5a5a5t5t5t5t5a5t5a5a5a6i646464646464646464646464646464646464646464666e6h6k6n6q6t6w6z6y7c7c7c7c7c7c7c6y7d7f7g7i6y6y6i
5a5a5a5a5a5t5t5t5a5a5a5a5a5a5t5a5a5t5t5a5a6g646464646464646464646464646464646464646464666e6h6k6n6q6t6w6z6y6y7c7c7c7c7c7c7c7d7f7g6y6y6y56
5a5a5a5a5a5t5a5t5a5a5t5t5t5a5t5a5a5a5t5a5a6d646464646464646464646464646464646464646464666e6h6k6n6q6t6w6z6y6y6y7c7c7c7c7c7c7d6y6y6y6y6y56
5a5a5a5a5a5t5a5t5t5t5t5a5t5t5t5a5a5a5t5a5a69646464646464646464646464646464646464646464696b6e6h6e6k6k6k6k6i6i6i6i7c7c7c7c7c6i6i6i6i565656
5a5a5a5a5a5t5a5a5a5a5a5a5a5a5a5a5a5a5t5a5a656464646464646464646464646464646464646464646466696c696g6g6f6f6e6i6i6i6i6i6i6i6i6i6i6i5656
5a5a5a5a5a5t5t5t5t5a5a5t5t5t5t5t5t5t5t5a5a6164646464646464646464646464646464646464646456616466656969686868686765625656565656565656
5a5a5a5a5a5a5a5a5t5t5t5t5a5a5a5a5t5a5a5a5a56646464646464646464646464646464646464646464565656606062616161626261565656565656565656
5a5a5a5a5a5a5a5a5a5a5a5a5a5a5a5a5t5a5a5a5a5v5v5w5w5v5v5v5v5v5v5v5v5v5v5v5w5w5v5v5v5v5v5w5v5v5w5w5656565656565656565656565656
5a5a5a5a5a5a5a5a5a5a5a5a5a5a5a5a5t5t5t5t5t5v5v5v5v5v5v5w5v5v5w5v5v5v5v5v5v5v5v5v5w5v5v5v5v5v5x5656565656565656565656565656
58585656565656565656565656565656565s5s5s5s5s5s5s5s5s5s5s5s5s5s5s5s5s5s5w5s5s5s5s5s5s5s5s5v5x5x56565656565656565656
58585856565656565656565656565656565656565w5q5q5q5q5q5q5q5q5q5q5q5t5q5q5q5q5q5q5q5q5q5w5q5s5w
3m3m3m3m58565656565656565656565656565656585n585656565656565656565t565656565656585858585858585858585858
3m3m3m3m58585856565656565656565656565658585n5858585858585656565658565656565858585858585858585858585858
3m3m3m3m58585858565656565656565656565n58585n5858585858585858585858585858585858585858585858585858585858
3m3m3m3m5858585858585656565n5n5n565n5n5n5n5n5858585858585858585858585858585858585858585858585858585858
3m3m3m3m585858585858585n5n5n5n5n5n5n5n5858585858585858585858585858585858585858585858585858585858585858
3m3m3m3m5858585858585n5n5n5n5n5n5n5n585858585858585858585858585858585858585858585858585858585858585858
3m3m3m3m5858585858585n5n5n5n5n5n5n5n585858585858585858585858585858585858585858585858585858585858585858
3m3m3m3m585858585858585n5n5n5n5n5n58585858585858585858585858585858585858585858585858585858585858585858
3m3m3m3m5858585858585858585n5n585858585858585858585858585858585858585858585858585858585858585858585858
3m3m3m3m5858585858585858585858585858585858585858585858585858585858585858585858585858585858585858585858
3m3m3m3m5858585858585858585858585858585858585858585858585858585858585858585858585858585858585858585858`.slice(1).split('\n');
export const DAWN_CELL=7.5,DAWN_SIZE=Object.freeze({i1:83,j1:71}),DAWN_ARRIVAL=Object.freeze({i:32,j:60,heading:0}),CROWN=14,HEAVEN=46;
const C=DAWN_CELL,{round,floor,abs,min,max,hypot,sin,cos,PI}=Math,W=84,H=72,key=(i,j)=>i+','+j,SIDES=[[0,-1],[1,0],[0,1],[-1,0]];
const inside=(i,j)=>i>=0&&j>=0&&i<W&&j<H;
export const planAt=(i,j)=>inside(i,j)?PLAN[j][i]||' ':' ';
// The ground itself, in metres above the sea; two letters of base 36 hold tenths of a metre from -20.
const LEVELS=new Float32Array(W*H).fill(-7);LEVEL.forEach((row,j)=>{for(let k=0;k*2<row.length;k++)LEVELS[j*W+k]=parseInt(row.slice(k*2,k*2+2),36)/10-20;});
export const levelAt=(i,j)=>inside(i,j)?LEVELS[j*W+i]:-7;
export const dawnRandom=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};

// ---- Ways above and below the ground ----
// Each is a line of cells from its first to its last, which lie on ordinary floor; the rest hang between them.
const line=(...stops)=>{const out=[stops[0]];for(let s=1;s<stops.length;s++){let [i,j]=stops[s-1];const [a,b]=stops[s];while(i!==a||j!==b){i+=Math.sign(a-i);if(i===a||stops[s-1][0]===a)j+=Math.sign(b-j)*(stops[s-1][0]===a?1:0);out.push([i,j]);}}return out;};
const way=(id,cells,rise)=>Object.freeze({id,cells,heights:cells.map((_,k)=>rise(k/(cells.length-1),k,cells.length-1))});
export const dawnWays=Object.freeze([
 way('spiral',line([30,28],[30,29],[36,29],[36,35],[32,35],[32,34]),(t,k,n)=>k===0?3:k===n?CROWN:3+(CROWN-3)*(k-.5)/(n-1)),
 way('root',line([31,30],[24,30],[24,24],[18,24]),t=>CROWN+(13-CROWN)*t-1.6*sin(t*PI)),
 way('stair',line([60,36],[60,37],[62,37],[62,39],[59,39],[59,43]),(t,k,n)=>k===n?6:-15+21*t),
 way('arch',line([67,48],[79,48]),t=>7.4+(HEAVEN-7.4)*sin(t*PI/2)**1.05),
 way('descent',line([79,57],[79,65],[44,65],[44,60]),t=>1+(HEAVEN-1)*cos(t*PI/2)**1.15)
]);
const wayCells=new Map(),links=new Set();
for(const w of dawnWays)w.cells.forEach((c,k)=>{if(k>0&&k<w.cells.length-1)wayCells.set(key(...c),{way:w,k});if(k){const a=key(...w.cells[k-1]),b=key(...c);links.add(a+'>'+b);links.add(b+'>'+a);}});
export const wayAt=(i,j)=>wayCells.get(key(i,j))||null;
const layerAt=(i,j)=>{const w=wayCells.get(key(i,j));if(w)return w.way.id;const c=planAt(i,j);return c==='K'?'crown':c==='n'?'heaven':'ground';};
// The height one stands at in the middle of a cell.
export const standAt=(i,j)=>{const w=wayCells.get(key(i,j));if(w)return w.way.heights[w.k];const c=planAt(i,j);return c==='K'?CROWN:c==='n'?HEAVEN:levelAt(i,j);};
const FLOOR='sjb.UyRwBYcOgSJfuKoaVern=i/';
export const isFloor=(i,j)=>FLOOR.includes(planAt(i,j))&&planAt(i,j)!==' ';
// Soft ground that runs into its neighbour; terraces keep a stone edge wherever their level changes.
const LOOSE='~smbdqT.fwBUyRYjehvz';
export function joined(i,j,a,b,walking=false){
 if(walking&&links.has(key(i,j)+'>'+key(a,b)))return true;
 const c=planAt(i,j),d=planAt(a,b),L=walking?levelAt:bedAt,D=abs(L(i,j)-L(a,b));if(c===' '||d===' ')return false;if('kp'.includes(c)||'kp'.includes(d))return D<.05&&'kp'.includes(c)&&'kp'.includes(d);if(walking&&layerAt(i,j)!==layerAt(a,b))return false;
 return D<=2.7&&('aoAxlL'.includes(c)===('aoAxlL'.includes(d))||LOOSE.includes(c)&&LOOSE.includes(d)||D<1.8);
}
// What lies under planks, boats and the sandbar that the tide still covers.
export const bedAt=(i,j)=>{const c=planAt(i,j);return c==='r'&&i>18&&i<21?(i===19?12.2:8.5):c==='w'||c==='B'?-1:c==='j'||c==='b'&&gateOf.has(key(i,j))?-1.3:levelAt(i,j);};
// Nine heights hold a cell: its middle, four edges and four corners. Neighbours that run into each other share them.
const grids=[new Map(),new Map()];
export function gridAt(i,j,walking=false){
 const store=grids[walking?1:0],k=key(i,j),old=store.get(k);if(old)return old;const own=(a,b)=>walking?standAt(a,b):bedAt(a,b),L=own(i,j),g=new Float32Array(9);g[4]=L;
 const side=(a,b)=>joined(i,j,i+a,j+b,walking)?(L+own(i+a,j+b))/2:L;g[1]=side(0,-1);g[7]=side(0,1);g[3]=side(-1,0);g[5]=side(1,0);
 for(const [a,b,n] of [[-1,-1,0],[1,-1,2],[-1,1,6],[1,1,8]]){
  if(walking&&wayCells.has(k)){g[n]=(g[b<0?1:7]+g[a<0?3:5])-L;continue;}
  // Everything around the corner that hangs together with this cell shares one height there.
  const ring=[[i,j],[i+a,j],[i+a,j+b],[i,j+b]],inThis=[true,false,false,false];for(let again=0;again<3;again++)for(let q=0;q<4;q++){const r=(q+1)%4;if(inThis[q]!==inThis[r]&&joined(...ring[q],...ring[r],walking))inThis[q]=inThis[r]=true;}
  let s=0,m=0;ring.forEach((c,q)=>{if(inThis[q]&&!(walking&&wayCells.has(key(...c)))){s+=own(...c);m++;}});g[n]=m?s/m:L;
 }
 store.set(k,g);return g;
}
const inGrid=(g,u,v)=>{const a=u<0?0:1,b=v<0?0:1,f=u<0?u*2+1:u*2,h=v<0?v*2+1:v*2,q=b*3+a;return (g[q]*(1-f)+g[q+1]*f)*(1-h)+(g[q+3]*(1-f)+g[q+4]*f)*h;};
export function dawnGround(x,z){const i=round(x/C),j=round(z/C);return inGrid(gridAt(i,j),x/C-i,z/C-j);}
export function dawnHeight(x,z){const i=round(x/C),j=round(z/C);return inGrid(gridAt(i,j,true),x/C-i,z/C-j);}

// ---- Seven threads, and what each of them opens ----
const goal=(id,i,j,colour,title,words,sound='thread')=>Object.freeze({id,i,j,colour,title,words,sound});
export const dawnGoals=Object.freeze([
 goal('tide',45,59,'f6f1e2','潮どめの石','潮が引いて、西の浅瀬に砂の道。\nふたりも、ここから歩きだした。','tide'),
 goal('red',32,49,'e8503f','赤い糸','ニライの火から、ひとすじ。\n北の門の結びめが、ほどけた。'),
 goal('blue',11,67,'2f9fd8','青い糸','礁のなかの、いちばん青いところ。\n離れ舟が、川口にならんだ。'),
 goal('yellow',17,38,'f4c63c','黄の糸','五つの穂のいろに、染めた糸。\n城の門が、ふたつひらいた。'),
 goal('green',33,32,'58b45c','緑の糸','神のおりた木の、若葉からひとすじ。\n根の橋が、西の城へのびていく。'),
 goal('orange',3,20,'f08a35','橙の糸','沈む日の、さいごの色。\n城の北の門が、夜へひらいた。'),
 goal('indigo',17,4,'4a5bc4','藍の糸','星の子は、煙になって空へ帰る。\n東の山で、穴の口がひらいた。'),
 goal('violet',60,26,'a566c8','紫の糸','ねむる日のそばで、竜がほどいてくれた。\n光の段が、海の上へ。'),
 goal('woven',66,48,'ffd9a0','明けもどろの花','七つの糸が、橋になる。\nニライカナイに、日の花がひらいた。','dawn'),
 goal('born',79,57,'fff4c8','ひとしずくの島','天の槍矛から、しずくが落ちた。\n南の海に、島が生まれていく。','dawn')
]);
// The threads in the order they lie in the rainbow, which is not the order they are found in.
export const dawnThreads=Object.freeze(['red','orange','yellow','green','blue','indigo','violet']);
const goalAt=new Map(dawnGoals.map(g=>[key(g.i,g.j),g])),goalOf=new Map(dawnGoals.map(g=>[g.id,g]));
const gate=(id,needs,cells,kind='knot',yaw=0)=>Object.freeze({id,needs,cells,kind,yaw});
const middle=id=>dawnWays.find(w=>w.id===id).cells.slice(1,-1);
export const dawnGates=Object.freeze([
 gate('bar','tide',[[21,61],[21,62],[21,63],[21,64],[20,64],[19,64],[18,64],[17,64]],'bar'),
 gate('north','red',[[32,43]]),gate('boats','blue',[[17,58],[18,58],[19,58]],'boats'),
 gate('west','yellow',[[22,48]],'knot',1),gate('front','yellow',[[12,32]]),gate('second','yellow',[[10,22]]),
 gate('inner','green',[[15,26]]),gate('root','green',middle('root'),'root'),
 gate('night','orange',[[13,15]]),gate('hill','orange',[[33,21]]),
 gate('mouth','indigo',[[39,12]],'knot',1),gate('burrow','indigo',[[40,21]]),
 gate('stair','violet',middle('stair'),'stair'),gate('sunrise','violet',[[52,48]],'knot',1),
 gate('arch','woven',middle('arch'),'rainbow'),gate('descent','born',middle('descent'),'rainbow')
]);
const gateOf=new Map();for(const g of dawnGates)for(const c of g.cells)gateOf.set(key(...c),g);
// What has been found on this visit. Nothing is written to the browser; opening only ever adds ways, so nobody is shut in.
const held=new Set();
export const dawnHeld=id=>held.has(id);
export const dawnCount=()=>dawnThreads.filter(t=>held.has(t)).length;
export function dawnForget(){held.clear();now=null;}
export function dawnHold(...ids){for(const id of ids)held.add(id);now=null;}

// ---- Who stands where ----
const person=(id,name,i,j,look,lines,face=0)=>Object.freeze({id,name,i,j,look,lines:Object.freeze(lines),face});
export const dawnResidents=Object.freeze([
 person('umi','舟守のウミ',34,59,'boatman',['ようこそ、明けもどろの島へ。\n白い鳥のまわるところが、次の道さ。','浜の足あとは、ふたりぶん。\nアマミチューと、シルミチューさ。','糸が七本そろうと、\n空に橋がかかるんだとさ。','日がのぼるのは、東の岬。\nぐるっと、ひとまわりだねえ。'],PI*.1),
 person('kana','機織りのカナ',25,46,'weaver',['かまどの火はね、\nニライカナイから、もらったのよ。','舟に乗る弟に、手ぬぐいを一枚。\n鳥になって、ついて行くから。']),
 person('sanra','三線ひきのサンラー',39,46,'sanshin',['五つの音で、だいたい足りる。\nあとの二つは、海が鳴らすさ。','チャンプルーな曲だって？\nほめ言葉だねえ。']),
 person('nabi','石垣のナビおばあ',25,53,'granny',['道がつきあたったら、右も左も見る。\n石敢當が、わらっているよ。','白い貝が三つ、ならんでいたらね。\nその先に、なにか待ってるさあ。','急がなくていいさあ。\nお日さまも、歩いてのぼる。']),
 person('taru','しおまねきのタルー',15,57,'child',['カニが、手まねきしてる。\n「あっちだよ」だって。','木の足のあいだは、\n魚の子の、学校なんだ。'],PI*.5),
 person('uto','糸うみのウト',10,37,'thread',['五つの穂は、海のむこうから\n白い壺で、流れてきたんだと。','芭蕉は、三年待って一反。\n糸は、つなぐところがいちばん強い。','黄いろは、福木の皮の色。\nお日さまの、うつし身さ。']),
 person('kiji','キジムナー',34,31,'kijimuna',['魚の目玉、もってない？\n左がわのが、いいんだけど。','タコの話は、しないで。\n……いま、しなかった？','アマミチューは、この木へおりた。\nおれ、見てたもん。','根っこの橋、\nおれが、よーく言っといた。']),
 person('gate','城の門番',9,29,'guard',['門は、押しても引いても開かない。\n糸が、ほどけるのさ。','てっぺんの森から、\n根の橋がかかったら、すごいだろうなあ。']),
 person('hoshi','星あつめの子',20,6,'star',['これ、星の子の骨なんだって。\nだから、そっと。','北の星がおとうさん、\n南の星がおかあさん。'],PI),
 person('aman','洞のアマン',48,13,'hermit',['わしらが、この島の\nいちばんはじめの住人よ。','ふたりは、この岩屋に住んでいた。\nたき火のあとが、まだあたたかい。','日はね、夜のあいだ\nこの穴を通って、東へ帰る。'],PI*.5),
 person('kame','竜宮の使い',61,30,'turtle',['お静かに。\nお日さまが、おやすみです。','お帰りの箱は、ありません。\nいつでも、また歩いてどうぞ。']),
 person('asa','朝を待つひと',62,46,'watcher',['水平線のむこうが、\nニライカナイ。火も穂も、あそこから。','まだ暗いね。\nでも、鳥はもう知ってる。'],PI*.5)
]);
const taken=new Set(dawnResidents.map(r=>key(r.i,r.j)));

// ---- Steps ----
const steppable=(i,j,a,b)=>{if(links.has(key(i,j)+'>'+key(a,b)))return true;const p=layerAt(i,j);return p===layerAt(a,b)&&!wayCells.has(key(i,j))&&abs(standAt(i,j)-standAt(a,b))<=2.7;};
const free=(i,j,has)=>{if(!isFloor(i,j)||taken.has(key(i,j)))return false;const g=gateOf.get(key(i,j));return !g||has.has(g.needs);};
export function dawnReach(has=held,i=DAWN_ARRIVAL.i,j=DAWN_ARRIVAL.j){
 const seen=new Set([key(i,j)]),queue=[[i,j]];
 for(const [a,b] of queue)for(const [di,dj] of SIDES){const k=key(a+di,b+dj);if(!seen.has(k)&&free(a+di,b+dj,has)&&steppable(a,b,a+di,b+dj)){seen.add(k);queue.push([a+di,b+dj]);}}
 return seen;
}
// The way from one goal to the next, as the two who made the island walked it: the shortest one open at that time.
export function dawnTrail(id){
 const n=dawnGoals.findIndex(g=>g.id===id),to=dawnGoals[n],from=n?[dawnGoals[n-1].i,dawnGoals[n-1].j]:[DAWN_ARRIVAL.i,DAWN_ARRIVAL.j],has=new Set(dawnGoals.slice(0,n).map(g=>g.id)),far=new Map([[key(to.i,to.j),0]]),queue=[[to.i,to.j]];
 for(const [a,b] of queue)for(const [di,dj] of SIDES){const k=key(a+di,b+dj);if(!far.has(k)&&free(a+di,b+dj,has)&&steppable(a+di,b+dj,a,b)){far.set(k,far.get(key(a,b))+1);queue.push([a+di,b+dj]);}}
 // Of the shortest ways the one that turns least.
 const way=[from];let [i,j]=from,d=SIDES[0];while(far.get(key(i,j))>0){const near=far.get(key(i,j))-1,go=([di,dj])=>far.get(key(i+di,j+dj))===near&&steppable(i,j,i+di,j+dj);d=go(d)?d:SIDES.find(go);i+=d[0];j+=d[1];way.push([i,j]);}return way;
}
// Corners that no order of finding ever reaches are not floor at all.
const everything=dawnReach(new Set(dawnGoals.map(g=>g.id)));
let now=null;const current=()=>now||=dawnReach();
export const dawnEver=(i,j)=>everything.has(key(i,j));
export const dawnOpen=(i,j)=>everything.has(key(i,j))&&free(i,j,held);
export const dawnStep=(i,j,a,b)=>dawnOpen(i,j)&&dawnOpen(a,b)&&steppable(i,j,a,b);
// The same once every thread is found: where anyone may ever walk.
export const dawnEverStep=(i,j,a,b)=>dawnEver(i,j)&&dawnEver(a,b)&&steppable(i,j,a,b);
export const dawnWorld=Object.freeze({
 height:dawnHeight,walkable:(x,z)=>dawnOpen(round(x/C),round(z/C)),
 move(x,z,dx,dz){const i=round(x/C),j=round(z/C),a=round((x+dx)/C),b=round((z+dz)/C);return dawnStep(i,j,a,b)?{x:x+dx,z:z+dz}:{x,z};}
});
// Reaching the heart of a place: hands back what was found there, once.
export function dawnTouch(i,j){const g=goalAt.get(key(i,j));if(!g||held.has(g.id)||g.id==='woven'&&dawnCount()<7||g.id==='born'&&!held.has('woven'))return null;held.add(g.id);now=null;return g;}
// The white birds circle over the next thing that can be walked to from here.
export function dawnNext(){const seen=current();return dawnGoals.find(g=>!held.has(g.id)&&seen.has(key(g.i,g.j)))||null;}
const NEEDS={tide:'潮がひけば、渡れそう。',red:'赤い糸の結びめ。',blue:'青い糸があれば、舟がならぶ。',yellow:'黄の糸の結びめ。',green:'緑の糸の結びめ。',orange:'橙の糸の結びめ。',indigo:'藍の糸の結びめ。',violet:'紫の糸の結びめ。',woven:'七つの糸が、橋になる。',born:'雲のへりまで行けば、つづきが架かる。'};
const SHUT={bar:'しずんだ砂の道',boats:'離れ舟',root:'とぎれた根の橋',stair:'上へつづく光',arch:'まだ薄い橋',descent:'まだ薄い橋',mouth:'山の穴',burrow:'山の穴'};
export function dawnShut(i,j){const g=gateOf.get(key(i,j));return g&&!held.has(g.needs)&&everything.has(key(i,j))?{id:g.id,needs:g.needs,colour:goalOf.get(g.needs).colour,title:SHUT[g.id]||'糸の結界',words:g.kind==='knot'?NEEDS[g.needs]+'\n同じ色の糸で、ほどける。':NEEDS[g.needs]}:null;}
export const dawnRoad=(i,j)=>dawnEver(i,j)&&('.jwBr=ui'.includes(planAt(i,j))||!!wayAt(i,j));
export function dawnSurface(x,z){const c=planAt(round(x/C),round(z/C));return 'jwBruK'.includes(c)?'wood':'sbU.SRya'.includes(c)?'sand':'gefvYn'.includes(c)?'grass':'stone';}
export const isSea=(i,j)=>{const a=round(i),b=round(j),c=planAt(a,b);return !'aAL'.includes(c)&&levelAt(a,b)<-.05&&!'oxl'.includes(c)||c===' ';};
export const isTall=(i,j)=>'ChHAxLT'.includes(planAt(i,j));

// ---- Weather and light ----
const rgb=h=>[0,2,4].map(k=>parseInt(h.slice(k,k+2),16)/255);
const mood=(bands,sunColour,cloudLit,cloudShade,light,shade,n)=>Object.freeze({bands:bands.split(' ').map(rgb),sunColour:rgb(sunColour),cloudLit:rgb(cloudLit),cloudShade:rgb(cloudShade),light:rgb(light).map(v=>v*(n.gain??1)),shade:rgb(shade),
 power:n.power??1,sun:n.sun??.5,lamps:n.lamps??.2,stars:n.stars??0,fog:n.fog??.6,ring:0,mist:n.mist??.2,west:n.west??.5,east:n.east??.5,banks:n.banks??.6,towers:n.towers??0,rain:n.rain??0,petals:n.petals??0,motes:n.motes??0,bubbles:n.bubbles??0,milky:n.milky??0,deep:n.deep??0,flower:n.flower??0,arc:n.arc??1,cover:n.cover??0,isle:n.isle??.6});
const region=(id,name,en,track,m)=>Object.freeze({id,name,en,track,mood:m});
export const dawnRegions=Object.freeze({
 lagoon:region('lagoon','真昼の礁湖','THE NOON LAGOON','noon',mood('dff6ea 8fe0e4 35b4dc 1470c0','fffbe0','ffffff','8fc3dc','fff6da','6f9fc0',{sun:.80,towers:1,banks:.45,power:1.14,fog:.42,mist:.06,gain:1.12})),
 village:region('village','赤瓦の昼さがり','RED TILES, AFTER NOON','tiles',mood('fff0cf ffd9a6 79c6d4 2c86bf','fff2c4','fff8ea','c9a9b0','ffe6b4','8892b0',{sun:.62,towers:.55,banks:.8,west:.7,east:.3,petals:.25,power:1.1,fog:.5,mist:.08,gain:1.1})),
 mangrove:region('mangrove','雨の川口','WHERE THE RAIN MEETS THE SEA','rainmouth',mood('cfe6da 9fc6bd 5f9aa4 3a6f86','eaf6e4','e2efe6','7fa09f','cfe8d8','6b8f92',{sun:.45,cover:.9,rain:1,banks:.3,power:.5,fog:1.15,mist:.75,lamps:.7,arc:.7})),
 basho:region('basho','芭蕉の段々','THE THREAD-BANANA STEPS','weave',mood('fff3cc f4dfa4 a9d0b4 4b9fb4','fff6cc','fffbe6','c3b79a','fff0cc','8a97a4',{sun:.42,banks:.9,west:.8,east:.2,motes:.35,power:1.06,fog:.7,mist:.3,gain:1.08})),
 banyan:region('banyan','千の根の森','THE WOOD OF A THOUSAND ROOTS','roots',mood('e2f2bc a4d49a 57a98c 24707a','f8ffd0','f0ffdc','86b092','f0f6bc','7ea898',{sun:.55,banks:.5,west:.55,east:.55,motes:1,power:1,fog:1.0,mist:.55,lamps:.8})),
 castle:region('castle','日の入りの城','THE CASTLE OF THE SETTING SUN','sunset',mood('ffd77a ff9a5a d85f74 6a3f86','fff0a8','ffc98a','a34f72','ffb067','8a628c',{sun:.075,west:1.1,east:0,banks:1,lamps:.7,power:1.12,fog:.6,mist:.3,stars:.15,gain:1.12})),
 stars:region('stars','星の子の野','THE FIELD OF STAR CHILDREN','starsand',mood('4f6fa8 2a4488 141f58 070d30','cfdcff','8aa0d8','27336c','9db6f2','50649f',{sun:.5,stars:1,milky:1,banks:.25,lamps:1,power:.62,fog:.7,mist:.3,motes:.3})),
 cave:region('cave','太陽の穴','THE BURROW OF THE SUN','burrow',mood('56719a 3d5688 2a3c6c 182346','ffd9a0','a9bedb','4c5a80','ffdcb4','9fb0d6',{sun:.4,west:.42,east:.42,cover:1,lamps:1,power:.92,fog:1.3,mist:.5,motes:.45,arc:0,isle:0})),
 palace:region('palace','龍の宮','THE HALL OF THE DRAGON','ryugu',mood('2f9fb4 1f86ac 15659a 0f4680','e8fff0','bff0ea','2a7f9f','bdf4e6','3f84a4',{sun:.8,cover:.6,deep:1,bubbles:.7,lamps:1,power:.86,fog:2.6,mist:0,arc:0,isle:0,banks:0,gain:1.05})),
 grove:region('grove','しずかな森','THE QUIET GROVE','quiet',mood('eef4dc bfdcc4 86b9b0 4f8f9c','fffce4','fbfff0','9fb8a8','f4f6cc','7f9a92',{sun:.7,banks:.3,power:.9,fog:.9,mist:.5,motes:.5})),
 cape:region('cape','あがりの岬','THE CAPE OF RISING','waiting',mood('f0a08c a9708e 4a4a86 1c2458','ffcfa0','d99aa0','4a4478','c8a8c8','5a5c94',{sun:.02,west:0,east:.7,stars:.7,milky:.25,banks:.8,lamps:.7,power:.62,fog:.6,mist:.5,isle:1})),
 dawn:region('dawn','明けもどろの花','THE FLOWER OF DAWN','akemodoro',mood('fff0a8 ffb56a f27a8c 5a6fc0','fff6c0','fff0c8','d9708c','ffdcae','a98bb4',{sun:.14,west:0,east:1.2,flower:1,banks:1,petals:.5,power:1.08,fog:.45,mist:.35,lamps:.3,isle:1,gain:1.14})),
 sky:region('sky','天の七色の橋','THE SEVEN-COLOURED BRIDGE','heaven',mood('ffe9c8 f9c4c4 9fb8ea 3f6cc4','fffbd8','ffffff','c79cc4','fff0cc','94a0d0',{sun:.26,west:.1,east:1,flower:.7,banks:.6,motes:.6,power:1.14,fog:.28,mist:.1,isle:1,gain:1.1}))
});
export function dawnZone(i,j){
 const c=planAt(i,j),w=wayAt(i,j);if(w){if(w.way.id==='stair')return standAt(i,j)<-1.5?'palace':'cape';if(w.way.id==='arch'||w.way.id==='descent')return standAt(i,j)>9?'sky':w.way.id==='arch'?'cape':'lagoon';return 'banyan';}
 if(c==='n')return 'sky';if(i>=53&&j>=18&&j<=41)return 'palace';if('ol'.includes(c)||i>=39&&i<=54&&j>=10&&j<=24&&c!=='f')return 'cave';if(i>=52&&j>=42&&j<=56)return 'cape';if(i>=43&&i<=51&&j>=44&&j<=55)return 'grove';
 if(i>=21&&i<=42&&j>=43&&j<=56)return 'village';if(i<=20&&j>=46&&j<=58)return 'mangrove';if(i<=21&&j>=34&&j<=45)return 'basho';if(j<=16&&i>=12&&i<=38&&(c!=='c'&&c!=='C')&&!(i<=14&&j>=15))return 'stars';if(i<=20&&j>=15&&j<=33)return 'castle';if(j>=17&&j<=42||i>=33&&i<=42&&j>=16&&j<=42)return 'banyan';return 'lagoon';
}
export const dawnRegionAt=(x,z)=>{const id=dawnZone(round(x/C),round(z/C));return dawnRegions[id==='cape'&&held.has('woven')?'dawn':id];};

export const dawnPlaces=Object.freeze([
 ['はじまりの桟橋','THE FIRST JETTY',32,60,5],['潮どめの石','THE STONE THAT HOLDS THE TIDE',45,59,5],['青の礁','THE BLUE REEF',12,66,6],['かまどの広場','THE THREE-STONE HEARTH',32,50,6],['木の足の水路','THE LEGS OF THE MANGROVES',9,48,6],
 ['糸の段','THE STEPS OF THREAD',12,36,6],['大ガジュマルの根もと','THE FOOT OF THE GREAT BANYAN',32,27,6],['千の根のてっぺん','THE CROWN OF A THOUSAND ROOTS',33,33,8],['日の入りの露台','THE TERRACE OF THE SETTING SUN',4,20,6],['御庭','THE STRIPED COURT',10,24,7],
 ['星砂の浜','THE SHORE OF STAR SAND',18,4,8],['すすきの迷い野','THE FIELD THAT LOSES ITS WAY',29,9,7],['ひかりの池','THE SHINING POOLS',44,17,7],['ねむる日の間','THE ROOM OF THE SLEEPING SUN',60,28,7],['日を待つ端','THE EDGE THAT WAITS FOR THE SUN',65,48,6],
 ['天の浮き島','THE ISLE OF HEAVEN',79,51,8],['庭のまえ','BEFORE THE GARDEN',47,51,6]
].map(([name,en,i,j,r])=>Object.freeze([name,en,i*C,j*C,r])));
// ---- What waits where a way ends (D046) ----
// [id, cell, the way one looks on arriving, name, words]. They are found by wandering: nothing lists, counts or stores them.
// Beasts and flowers are those of the southern islands; what they do here is made up. docs/dawn-island.md keeps the two apart.
export const dawnSecrets=Object.freeze([
 ['well',27,7,0,'星をくむ井戸','じっとしていると、\n底のほうから、のぼってくる。'],
 ['moon',27,5,1,'三日月のねどこ','まんまるになる夢を、\n見ているところ。'],
 ['robe',37,7,2,'天の衣','風のない夜も、\nこれだけは、帰りたがる。'],
 ['run',37,14,2,'星ころがし','だれが、いつ、つくったのか。\n星だけが、遊びかたを知っている。'],
 ['harp',52,18,1,'石の琴','一寸のびるのに、百年。\n一曲ぶんの、しずくの列。'],
 ['hands',45,19,3,'手のあと','大きいのと、すこし小さいの。\nあとは、かぞえきれない。'],
 ['bats',51,19,2,'さかさの寝室','みんな、天井に立っている。\nさかさまなのは、こちらのほう。'],
 ['pools',45,13,2,'ひかる水たまり','うごかなければ、\n光のほうから、輪になる。'],
 ['eels',67,27,2,'砂のなかのひとたち','足音がすると、ひっこむ。\n足音がやむと、相談がはじまる。'],
 ['clam',66,28,1,'ねぼけ貝','いそぐ人には、ただの岩。\n待つ人には、灯台。'],
 ['gold',9,34,3,'黄金のさなぎ','金いろの部屋で、\n羽の折りかたを、考えている。'],
 ['frogs',15,34,1,'かえるの楽隊','きこえなくなったら、\nあなたのせい。'],
 ['drops',18,37,1,'しずくの階段','ひとつぶの雨が、\n遠まわりを、楽しんでいる。'],
 ['ox',8,42,0,'水牛と白鷺','のせるほうも、のるほうも、\nなにも、きめていない。'],
 ['pair',34,41,3,'ほたるの間','ばらばらの光が、\nむかしのことを、思いだす。'],
 ['giant',40,41,2,'巨人の足あと','天を、もちあげたとき、\nここで、ふんばった。'],
 ['fisher',26,36,1,'火の色の鳥','雨のまえに、よくうたう。\nうたい終わると、水へ。'],
 ['peek',27,37,3,'だれかいる','見ているのは、\nこちらのほうだけ、でもない。'],
 ['mushrooms',32,37,1,'ひかるきのこ','ひとつ灯ると、\nとなりも、ねていられない。'],
 ['sanshin',39,53,0,'ひとりでに鳴る三線','弾いている人は、\nとっくに、夕ごはん。'],
 ['floats',38,55,1,'浮き玉','なかに入っているのは、\n遠い海の、ひと息ぶん。'],
 ['conches',18,63,0,'貝の道','北へ渡るのを、待っている。\n二千年ほど、風まち。'],
 ['dugong',13,64,3,'海のひと','息をしに、あがってくる。\nこちらも、息をとめて待つ。']
].map(([id,i,j,heading,name,words])=>Object.freeze({id,i,j,heading,name,words})));
const scene=(id,i,j,radius,name,words)=>Object.freeze({id,i,j,radius,name,words});
export const dawnScenes=Object.freeze([
 scene('dawn:village',32,54,40,'赤い屋根','屋根の獅子は、二匹でひとつ。\n口をあけたのと、とじたのと。'),
 scene('dawn:east',52,66,70,'東のかなた','水平線のうえに、うすい光。\nニライカナイ、と呼ばれている。'),
 scene('dawn:steps',32,58,12,'ふたりの足あと','大きいのと、すこし小さいの。\n海から上がって、島のおくへ。'),
 scene('dawn:pair',38,62,30,'ふたつ岩','肩をならべて、沖を見ている。\n島ができた日から、ずっと。'),
 scene('dawn:hearth',32,50,14,'火の神','石を三つ。水と、塩と、青い枝。\nこの火は、海のむこうから来た。'),
 scene('dawn:jar',39,59,14,'白い壺','波が、そっと置いていった。\n五つの芽が、もう出ている。'),
 scene('dawn:grains',17,37,16,'五つの穂','ニライカナイから、流れてきた種。\nいまは、段々のぜんぶ。'),
 scene('dawn:crown',33,31,14,'神のおりる木','いちばん高い枝は、天のとなり。\nクバの葉が、席をあけている。'),
 scene('dawn:home',44,11,14,'ふたりの岩屋','座る石が、ふたつ。\n寄りかかった石も、ふたつ。'),
 scene('dawn:nirai',65,48,20,'ニライカナイ','火も、穂も、あの光から来た。\nまだ暗いうちが、いちばん近い。'),
 scene('dawn:aman',55,63,60,'歩く島','大きな貝をせおって、\n林ごと、ひっこしの途中。'),
 scene('dawn:clam',12,66,22,'青いところ','深いところほど、\n色は、声をひそめている。'),
 scene('dawn:sign',27,49,14,'つきあたりの石','まっすぐ来るものは、\nここで、いちど考える。'),
 scene('dawn:cloth',12,37,24,'干された布','風にも、\n手ざわりがある。'),
 scene('dawn:tree',33,30,60,'大ガジュマル','どれが幹で、どれが根か。\n木も、もう忘れている。'),
 scene('dawn:west',2,20,50,'沈むところ','日は、海へ入るのではなく、\n海の下へ、出かけていく。'),
 scene('dawn:court',10,20,30,'日のしるし','赤い柱のおくに、\n日のかたちの、あかり。'),
 scene('dawn:cluster',20,8,90,'むれ星','あの星のかたまりが高くなったら、\n種をまく。むかしの、こよみ。'),
 scene('dawn:sleep',60,26,24,'ねむる日','いちにち照らして、\nいまは、ゆめのなか。'),
 scene('dawn:dragon',60,22,40,'紫の竜','ひげの先まで、\n潮のゆれに、まかせている。'),
 scene('dawn:garden',47,48,20,'ひらかない庭','ここから先は、神さまの庭。\nおじぎをして、引きかえす。'),
 scene('dawn:spear',79,53,20,'アマミチューとシルミチュー','天の槍矛で、海をかきまぜる。\nはじめの日と、おなじ手つきで。'),
 scene('dawn:below',79,57,60,'島のかたち','歩いた道が、ぜんぶ見える。\n糸のように、ひとつづき。'),
 ...dawnSecrets.map(q=>scene('secret:'+q.id,q.i+[0,.5,0,-.5][q.heading],q.j+[-.5,0,.5,0][q.heading],5,q.name,q.words))
]);

// ---- Three white shells in a row, where the way to one of the places that wait turns off (D046) ----
// `heading` is the way to go on, `seen` the way one is walking when one comes to them.
const TURNS=[[0,-1],[1,0],[0,1],[-1,0]];
export const dawnMarks=Object.freeze((()=>{
 const back=new Map([[key(DAWN_ARRIVAL.i,DAWN_ARRIVAL.j),null]]),queue=[[DAWN_ARRIVAL.i,DAWN_ARRIVAL.j]],marks=[],used=new Set();
 for(const [i,j] of queue)for(const [a,b] of SIDES){const k=key(i+a,j+b);if(!back.has(k)&&dawnEverStep(i,j,i+a,j+b)){back.set(k,[i,j]);queue.push([i+a,j+b]);}}
 for(const s of dawnSecrets){
  const line=[[s.i,s.j]];while(line.length<12){const next=back.get(key(...line[line.length-1]));if(!next)break;line.push(next);}
  for(let n=1,last=-9,made=0;n<line.length&&made<2;n++){const [i,j]=line[n],[a,b]=line[n-1],[c,d]=line[n+1]||[2*i-a,2*j-b],ways=TURNS.filter(([x,y])=>dawnEverStep(i,j,i+x,j+y)).length;if(ways<3||n-last<4||wayAt(i,j)||used.has(key(i,j)))continue;last=n;made++;used.add(key(i,j));marks.push(Object.freeze({id:s.id,i,j,heading:TURNS.findIndex(([x,y])=>i+x===a&&j+y===b),seen:TURNS.findIndex(([x,y])=>c+x===i&&d+y===j)}));}
 }
 return marks;
})());
